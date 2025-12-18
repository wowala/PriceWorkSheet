import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { NavLink } from 'react-router-dom';
import '../custom.scss';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import userService from '../../services/user-service';
import DataTable from 'react-data-table-component';
import DatePicker from 'react-datepicker';
import supplierInitialState from './QuoteInfo';
import initialStockInfo from './QuoteInfo';
import { estilos } from '../../components/Widgets/estilos';

const SupplierSettings = () => {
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
      catCode: ''
    }
  ];


  const inistialStockInfo = {
    stockcode: '',
    stockname: ''
  };

  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const { user, logout } = useAuth();
  const [searchSupplierModal, setSearchSupplierModal] = useState(false);
  const [supplierInfo, setSupplierInfo] = useState([supplierInitialState]);
  const [fillSupplierInfo, setFillSupplierInfo] = useState([supplierInitialState]);
  const [searchSupplierInfo, setSearchSupplierInfo] = useState('');
  const [supplierCode, setSupplierCode] = useState('');
  const [supProducts, setSupProducts] = useState([initialStockInfo]);
  const [fillSupplierStocks, setFillSupplierStocks] = useState([initialStockInfo]);
  const [selectedProduct, setSelectedProduct] = useState([initialStockInfo]);
  const [productDetailsModal, setProductDetailsModal] = useState(false);
  const [productCode, setProductCode] = useState('');
  const [combSing, setComSing] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [updateQuoteModal, setUpdateQuoteModal] = useState(false);
  const [addStockModal, setAddStockModal] = useState(false);
  const [productInfo, setProductInfo] = useState([initialProductsState]);
  const [fillProductInfo, setFillProductInfo] = useState([initialProductsState]);
  const [searchProductInfo, setSearchProductInfo] = useState('');
  const [selectProductModal, setSelectProductModal] = useState(false);
  const [pcode, setPCode] = useState('');
  const [pname, setPname] = useState('');
  const [newStockCode, setNewStockCode] = useState('');
  const [minDate, setMinDate] = useState(new Date());
  const [jointStockCodes, setJointStockCodes] = useState([]);
  const [jointStockCodesModal, setJointStockCodesModal] = useState(false);
  const [searchStockInfo, setSearchStockInfo] = useState('');
  const [stockCodeModal, setStockCodeModal] = useState(false);
  const [stockInfo, setStockInfo] = useState([inistialStockInfo]);
  const [fillStockInfo, setFillStockInfo] = useState([inistialStockInfo]);
  const [combinedStock, setCombinedStock] = useState('');
  const [hideError, setHidError] = useState(true);
  const [hideSuccess, setHideSuccess] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [deleteCode, setDeleteCode] = useState('');
  const [deleteCodeModal, setDeleteCodeModal] = useState(false);
  const [searchProduct, setSearchProdcut] = useState('');
  const [firstDate, setFirstDate] = useState(new Date());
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

  const showStockModal = () => {
    if (cmpId === '') {
      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'No Company Selected' });
    }
    else {
      setSupplierCode('');
      setProductCode('');
      setNewStockCode('');
      setPCode('');
      setPname('');



      setAddStockModal(true);
    }
  };

  const pickProduct = (pcode, pname) => {
    setPCode(pcode);
    setPname(pname);
    setSelectProductModal(false);
    setNewStockCode((supplierCode + pcode).trim());

  };

  const pickSupplier = (id) => {
    setSupplierCode(id);
    setSearchSupplierModal(false);
    setNewStockCode((id + pcode).trim());
  };

  const getActiveEndDate = () => {
    userService
      .getActiveEndDate(cmpId)
      .then((response) => {
        setFirstDate(new Date(response.data));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const showStockCodes = (code) => {
    let stockDate = moment(new Date()).format('DD-MMM-YYYY')
    userService
      .getJointStocks(cmpId, stockDate, code)
      .then((response) => {
        setStockInfo(response.data);
        setFillStockInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchMinDate = () => {
    userService
      .getMinDate(cmpId)
      .then((response) => {
        setMinDate(new Date(response.data));
      })
      .catch((e) => {
        console.log(e);
      });
  };


  const showProductsModal = () => {
    if (supplierCode === '') {
      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Select a supplier first' });
    }
    else {
      setSelectProductModal(true);
    }
  };

  const handleStockChange = (e) => {
    e.preventDefault();

    const { name, value } = e.target;
    setSelectedProduct({ ...selectedProduct, [name]: value });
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

  const showSearchSupplierModal = () => {
    setSearchSupplierModal(true);
  };
  const showSuppliers = () => {
    userService
      .getCompanySuppliers(cmpId)
      .then((response) => {
        setSupplierInfo(response.data);
        setFillSupplierInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    showSuppliers();
    showProducts();
    fetchMinDate();
    companyStockCodes();
    getActiveEndDate();
  }, []);

  useEffect(() => {
    const result = stockInfo.filter((item) => {
      if (!searchStockInfo.includes('\\')) {
        return (
          (item.stockcode && item.stockcode.toLowerCase().match(searchStockInfo.toLowerCase())) ||
          (item.stockname && item.stockname.toLowerCase().match(searchStockInfo.toLowerCase()))
        );
      } else return '';
    });
    setFillStockInfo(result);
  }, [searchStockInfo, stockInfo]);

  useEffect(() => {
    const result = supplierInfo.filter((item) => {
      if (!searchSupplierInfo.includes('\\')) {
        return (
          (item.supplierCode && item.supplierCode.toLowerCase().match(searchSupplierInfo.toLowerCase())) ||
          (item.supplierName && item.supplierName.toLowerCase().match(searchSupplierInfo.toLowerCase()))
        );
      } else return '';
    });
    setFillSupplierInfo(result);
  }, [searchSupplierInfo, supplierInfo]);

  useEffect(() => {
    const result = supProducts.filter((item) => {
      if (!searchProduct.includes('\\')) {
        return (
          (item.stockCode && item.stockCode.toLowerCase().match(searchProduct.toLowerCase()))

        );
      } else return '';
    });
    setFillSupplierStocks(result);
  }, [searchProduct, supProducts]);


  useEffect(() => {
    userService
      .getSupplerProductDetails(productCode)
      .then((response) => {
        setSelectedProduct(response.data);
      })
      .catch((e) => {
        console.log(e);
      });

    userService
      .getCombinedSingle(productCode)
      .then((response) => {
        setComSing(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }, [productCode]);

  const updateStockQuote = () => {
    let effectiveDate = moment(startDate).format('DD-MMM-YYYY');

    userService
      .updatePriceList(productCode, effectiveDate, cmpId)
      .then((response) => {
        successHandler({ title: 'Price Updated!!', type: 'success', text: 'Price In the Price List Updated Successfully' });
        setUpdateQuoteModal(false);
      })
      .catch((e) => {
        setUpdateQuoteModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
      });
  };

  const updateStock = (e) => {
    e.preventDefault();
    var data = {
      stockName: selectedProduct.stockName,
      cmpId: cmpId,
      supplierCode: selectedProduct.supplierCode,
      productCode: selectedProduct.productCode,
      computerCost: selectedProduct.computerCost,
      hpCost: selectedProduct.hpCost,
      cashCost: selectedProduct.cashCost,
      adminCost: selectedProduct.adminCost,
      depositAmount: selectedProduct.depositAmount,
      instPeriod: selectedProduct.instPeriod,
      vatRate: selectedProduct.vatRate,
      vatStatus: selectedProduct.vatRate === 0 ? 'N' : selectedProduct.vatRate === null ? 'N' : 'Y',
      hppriceChk: selectedProduct.hppriceChk,
      depositChk: selectedProduct.depositChk,
      instalPrdChk: selectedProduct.instalPrdChk,
      newcommMode: selectedProduct.newcommMode,
      catCode: selectedProduct.catCode,
      actualCashPrice: selectedProduct.actualCashPrice,
      vatIn: selectedProduct.vatIn,
      vatout: selectedProduct.vatout,
      lastUnitCost: selectedProduct.lastUnitCost,
      transDate: selectedProduct.transDate ? new Date(selectedProduct.transDate) : null,
      combinedSingle: combSing,
      vatrateInn: selectedProduct.vatrateInn,
      vatinn: selectedProduct.vatinn,
      vatOut: selectedProduct.vatOut,
      stockCatCode: selectedProduct.catCode === 'L' ? 10 : 20,
      vatInnn: selectedProduct.vatInnn,
      cashClassCode: selectedProduct.cashClassCode,
      hpClassCode: selectedProduct.hpClassCode,
      csClassCode: selectedProduct.csClassCode,
      msClassCode: selectedProduct.msClassCode,
      panel: selectedProduct.panel,
      accYear: selectedProduct.accYear,
      accMonth: selectedProduct.accMonth,
      processDate: new Date(firstDate),
      ourCost: selectedProduct.ourCost,
      vatPj: selectedProduct.vatPj,
      prevCost: selectedProduct.prevCost,
      activeDormant: selectedProduct.activeDormant,
      inoutStock: selectedProduct.inoutStock,
      shnsh: selectedProduct.shnsh,
      multipleSingle: selectedProduct.multipleSingle,
      vatableYn: selectedProduct.vatRate === 0 ? 'N' : selectedProduct.vatRate === null ? 'N' : 'Y',
      supplierDiscount: selectedProduct.supplierDiscount,
      actualSupplierPrice: selectedProduct.actualSupplierPrice
    };

    userService
      .putIstSupplierProducts(selectedProduct.stockCode, data)
      .then((response) => {
        setProductDetailsModal(false);
        successHandler({ title: 'Stock Updated!!', type: 'success', text: 'Stock Item Updated Successfully' });
        setProductCode(selectedProduct.stockCode);
        companyStockCodes();

        var priceData = {
          cmpId: cmpId,
          stockCode: selectedProduct.stockCode,
          pDate: selectedProduct.transDate ? moment(selectedProduct.transDate).format('DD-MMM-YYYY') : moment(new Date(firstDate)).format('DD-MMM-YYYY'),
          combinedSingle: selectedProduct.combinedSingle == null ? 'S' : selectedProduct.combinedSingle,
          pUser: user?.username
        };

        userService
          .addNewPriceListItem(priceData)
          .then((response) => {
            ;
            successHandler({ title: 'Item Updated!!', type: 'success', text: 'New Stock Item Successfully Updated' });
          })
          .catch((e) => {
            setProductDetailsModal(false);
            sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Failed to update Stock item. Please, consult the administrator' });
          });

      })
      .catch((e) => {
        setProductDetailsModal(false);
        sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
        setProductCode(selectedProduct.stockCode);
      });

    userService
      .inteGrateWithKct(cmpId)
      .then((response) => {
      })
      .catch((e) => {
      });
  };

  const addStockItem = (e) => {
    const found = supProducts.some(el => el.stockCode === newStockCode);

    if (found) {
      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Stock Code Already taken' });
    }
    else {
      e.preventDefault();
      var data = {
        stockCode: newStockCode,
        stockName: selectedProduct.stockName,
        cmpId: cmpId,
        supplierCode: supplierCode,
        productCode: pcode,
        computerCost: selectedProduct.computerCost,
        hpCost: selectedProduct.hpCost,
        cashCost: selectedProduct.cashCost,
        adminCost: selectedProduct.adminCost,
        depositAmount: selectedProduct.depositAmount,
        instPeriod: selectedProduct.instPeriod,
        vatRate: selectedProduct.vatRate,
        vatStatus: selectedProduct.vatRate === 0 ? 'N' : selectedProduct.vatRate === undefined ? 'N' : 'Y',
        hppriceChk: selectedProduct.hppriceChk,
        depositChk: selectedProduct.depositChk,
        instalPrdChk: selectedProduct.instalPrdChk,
        newcommMode: selectedProduct.newcommMode,
        catCode: selectedProduct.catCode === undefined ? 'H' : selectedProduct.catCode,
        actualCashPrice: selectedProduct.actualCashPrice,
        vatIn: selectedProduct.vatIn,
        vatout: selectedProduct.vatout,
        lastUnitCost: selectedProduct.lastUnitCost,
        transDate: new Date(firstDate),
        combinedSingle: selectedProduct.combinedSingle === undefined ? 'S' : selectedProduct.combinedSingle,
        vatrateInn: selectedProduct.vatrateInn,
        vatinn: selectedProduct.vatinn,
        vatOut: selectedProduct.vatOut,
        stockCatCode: selectedProduct.catCode === undefined ? 20 : selectedProduct.catCode === 'L' ? 10 : 20,
        vatInnn: selectedProduct.vatInnn,
        cashClassCode: selectedProduct.cashClassCode === undefined ? 10 : selectedProduct.cashClassCode,
        hpClassCode: selectedProduct.hpClassCode === undefined ? 10 : selectedProduct.hpClassCode,
        csClassCode: selectedProduct.csClassCode === undefined ? 10 : selectedProduct.csClassCode,
        msClassCode: selectedProduct.msClassCode === undefined ? 10 : selectedProduct.msClassCode,
        panel: selectedProduct.panel === undefined ? 'O' : selectedProduct.panel,
        accYear: selectedProduct.accYear,
        accMonth: selectedProduct.accMonth,
        processDate: new Date(firstDate),
        ourCost: selectedProduct.ourCost,
        vatPj: selectedProduct.vatPj,
        prevCost: selectedProduct.prevCost,
        activeDormant: selectedProduct.activeDormant === undefined ? 'A' : selectedProduct.activeDormant,
        inoutStock: selectedProduct.inoutStock === undefined ? 'I' : selectedProduct.inoutStock,
        shnsh: selectedProduct.shnsh === undefined ? 'N' : selectedProduct.shnsh,
        multipleSingle: selectedProduct.multipleSingle === undefined ? 'S' : selectedProduct.multipleSingle,
        vatableYn: selectedProduct.vatRate === 0 ? 'N' : selectedProduct.vatRate === undefined ? 'N' : 'Y',
        supplierDiscount: selectedProduct.supplierDiscount,
        actualSupplierPrice: selectedProduct.actualSupplierPrice
      };
      console.log(data);

      userService
        .postIstSupplierProducts(data)
        .then((response) => {
          setAddStockModal(false);
          successHandler({ title: 'Item Added!!', type: 'success', text: 'Stock Item Updated Successfully' });
          setProductCode(newStockCode);
          companyStockCodes();

          var priceData = {
            cmpId: cmpId,
            stockCode: newStockCode,
            pDate: moment(firstDate).format('DD-MMM-YYYY'),
            combinedSingle: selectedProduct.combinedSingle == null ? 'S' : selectedProduct.combinedSingle,
            pUser: user?.username
          };

          userService
            .addNewPriceListItem(priceData)
            .then((response) => {
              ;
              successHandler({ title: 'Item Added!!', type: 'success', text: 'New Stock Item Successfully Added to Price List' });
            })
            .catch((e) => {

              sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'Failed to add new Stock item to price list. Please, consult the administrator' });
            });

        })
        .catch((e) => {
          setProductDetailsModal(false);
          sweetAlertHandler({ title: 'Error!!', type: 'danger', text: e });
          // setProductCode(newStockCode);
        });

      userService
        .inteGrateWithKct(cmpId)
        .then((response) => {
        })
        .catch((e) => {
        });
    }
  };

  const refreshProductDetails = (code) => {
    setProductCode(code);
  };

  const showProductDetailsModal = () => {
    setProductDetailsModal(true);
  };


  const showUpdateQuoteModal = () => {
    setUpdateQuoteModal(true);
  };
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

  const viewStocks = (code) => {
    userService
      .getJointStockCodes(code, cmpId)
      .then((response) => {
        setJointStockCodes(response.data);
      })
      .catch((e) => {
        console.log(e);
      });

  };
  const deleteJointStockCode = () => {

    setHidError(true);
    setHidError(true);
    setErrorMessage('');
    setSuccessMessage('');
    console.log(deleteCode);
    userService
      .addJointStocks(cmpId, deleteCode, combinedStock, 'D')
      .then((response) => {
        setHideSuccess(false);
        setSuccessMessage('Stock Item deleted from the Joint Stock Code');
        viewStocks(combinedStock);
        showStockCodes(combinedStock)
      })
      .catch((e) => {
        setHidError(false);
        setErrorMessage('Failed to delete stock Item from the joint stock code. Consult administrator')
      });

  };

  const insertJointStock = (code) => {
    setHidError(true);
    setHidError(true);
    setErrorMessage('');
    setSuccessMessage('');
    userService
      .addJointStocks(cmpId, code, combinedStock, 'A')
      .then((response) => {
        setHideSuccess(false);
        setSuccessMessage('New Stock Item Added to the Joint Stock Code');
        viewStocks(combinedStock);
        showStockCodes(combinedStock)
      })
      .catch((e) => {
        setHidError(false);
        setErrorMessage('Failed to add new stock Item to the joint stock code. Consult administrator')
      });

  };

  const checkCombinedStock = (comb, code) => {
    if (comb && comb.trim() === 'S') {
      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'You can only perform this action for combined stock items' });

    }
    else if (comb === null) {
      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'You can only perform this action for combined stock items' });
    }
    else {

      viewStocks(code);
      setCombinedStock(code);
      showStockCodes(code);
      setJointStockCodesModal(true);
    }
  };

  const changeDeleteCode = (code) => {
    setDeleteCode(code);
  };

  const showDeleteModal = () => {
    setHidError(true);
    setHideSuccess(true);
    setErrorMessage('');
    setSuccessMessage('');
    setDeleteCodeModal(true);

  };

  const showStockCodeModal = () => {
    setHidError(true);
    setHideSuccess(true);
    setErrorMessage('');
    setSuccessMessage('');
    setSearchStockInfo('');
    setStockCodeModal(true);
  };

  const companyStockCodes = () => {
    userService
      .getCompanyStockCodes(cmpId)
      .then((response) => {
        setSupProducts(response.data);
        setFillSupplierStocks(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  }

  const supplierColumns = [
    {
      name: 'Supplier Code',
      selector: (row) => row.supplierCode,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Supplier Name',
      selector: (row) => row.supplierName,
      sortable: true,
      // width: '10rem',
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
            onClick={() => pickSupplier(row.supplierCode)}
          >
            Select
          </Button>
        </div>
      )
    }
  ];

  const supplierProductsColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockCode,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockName,
      sortable: true,
      width: '15rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Product Code',
      selector: (row) => row.productCode,
      sortable: true,
      // width: '8rem',
      style: { justifyContent: 'center' }
    },

    {
      name: 'Supplier Cost',
      selector: (row) => row.computerCost && row.computerCost.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'right', paddingRight: '30px' }
    },

    // {
    //   name: 'Admin Cost',
    //   selector: (row) => row.adminCost,
    //   sortable: true,
    //   width: '8rem',
    //   style: { justifyContent: 'left' }
    // },
    {
      name: 'Our Cost',
      selector: (row) => row.ourCost && row.ourCost.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'right', paddingRight: '60px' }
    },

    {
      name: 'More Details',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              refreshProductDetails(row.stockCode);
              showProductDetailsModal();
            }}
          >
            More Details
          </Button>
        </div>
      )
    },
    {
      name: 'Update Price List',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              refreshProductDetails(row.stockCode);
              showUpdateQuoteModal();
            }}
          >
            Update Price List
          </Button>
        </div>
      )
    },

    {
      name: 'Attach Stock',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              checkCombinedStock(row.combinedSingle, row.stockCode);
              //  showUpdateQuoteModal();
            }}
          >
            View/Edit Stock Items
          </Button>
        </div>
      )
    }
  ];

  const jointStockCodeColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockname,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Supplier Cost',
      selector: (row) => row.suppliercost,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'VAT Rate',
      selector: (row) => row.vatrate,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Vatable?',
      selector: (row) => row.vatableyn,
      sortable: true,
      width: '6rem',
      style: { justifyContent: 'left' }
    },

    {
      name: 'Remove',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-danger'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => {
              changeDeleteCode(row.stockcode);
              showDeleteModal();
            }}
          >
            Delete
          </Button>
        </div>
      )
    },
  ];



  const productsColumns = [
    {
      name: 'Product Code',
      selector: (row) => row.productCode,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Product Name',
      selector: (row) => row.productName,
      sortable: true,
      width: '10rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Select Product',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px', backgroundColor: 'green', color: 'white' }}
            onClick={() => {
              pickProduct(row.productCode, row.productName);
            }}
          >
            Select Product
          </Button>
        </div>
      )
    }
  ];


  const StockCodeColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockname,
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
            onClick={() => insertJointStock(row.stockcode)}
          >
            Attach Stock Item
          </Button>
        </div>
      )
    }
  ];

  return (
    <React.Fragment>
      {currUser&&currUser?.id ? (
        <>
          <Card className="user-profile-list mt-0">
            <Card.Body className="p-0">

              <Row className="">
                <Col md={12}>
                  <Card className="user-profile mb-1 mx-2 ">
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
                          Stock Management
                        </Link>
                      </li>

                    </ul>
                  </Card>
                </Col>
              </Row>
              <Row>
                {/* <Col md={3} className="order-md-2"> */}
                <div className="tab-content">
                  <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                    <div className="fieldset mx-1">
                      <Row>
                        <Col>
                          <DataTable
                            columns={supplierProductsColumns}
                            data={fillSupplierStocks}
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
                            subHeaderComponent={<>
                              <Col></Col>
                              <Col>
                                <Button className="btn btn-sm btn-primary mr-5" style={{ fontSize: '15px' }} onClick={() => { showStockModal() }}>
                                  + Add New Stock Item
                                </Button>
                              </Col>

                              <input
                                type="text"
                                className="form-control w-25"
                                placeholder="Search..."
                                autoFocus
                                value={searchProduct}
                                onChange={(e) => setSearchProdcut(e.target.value)}
                              />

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
            </Card.Body>
          </Card>
        </>
      ) : (
        <>
          <NavLink to="/auth/signin-2" className="f-w-400">
            No component
          </NavLink>
        </>
      )}

      {searchSupplierModal === true ? (
        <Modal
          size="lg"
          show={searchSupplierModal}
          onHide={() => {
            setSearchSupplierModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Company Suppliers</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <DataTable
                columns={supplierColumns}
                data={fillSupplierInfo}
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
                    value={searchSupplierInfo}
                    onChange={(e) => setSearchSupplierInfo(e.target.value)}
                  />
                }
                customStyles={estilos}
              ></DataTable>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ''
      )}

      {productDetailsModal === true ? (
        <Modal
          size="xl"
          show={productDetailsModal}
          onHide={() => {
            setProductDetailsModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Product Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockCode">
                    Stock Code
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="stockCode"
                    name="stockCode"
                    value={selectedProduct.stockCode}
                  //onChange={(e) => setVatRate(e.target.value)}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockName">
                    Stock Name*
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="stockName"
                    name="stockName"
                    readOnly={false}
                    value={selectedProduct.stockName}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="computerCost">
                    Supplier Cost*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="computerCost"
                    name="computerCost"
                    value={selectedProduct.computerCost}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="supplierDiscount">
                    Supplier Discount*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="supplierDiscount"
                    name="supplierDiscount"
                    value={selectedProduct.supplierDiscount}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="actualSupplierPrice">
                    Actual Suppler Price*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="actualSupplierPrice"
                    name="actualSupplierPrice"
                    value={selectedProduct.actualSupplierPrice}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>

            </Row>
            <Row>

              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatRate">
                    VAT Rate*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatRate"
                    name="vatRate"
                    value={selectedProduct.vatRate}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatStatus">
                    VAT Status
                  </label>
                  <select
                    name="vatStatus"
                    className="form-control form-control-sm"
                    Value={selectedProduct.vatStatus ? selectedProduct.vatStatus : ''}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={selectedProduct.vatStatus}>{selectedProduct.vatStatus}</option>
                  </select>
                </div>
              </Col>

              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatrateInn">
                    VAT In*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatrateInn"
                    name="vatrateInn"
                    value={selectedProduct.vatrateInn}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatOut">
                    VAT Out*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatOut"
                    name="vatOut"
                    value={selectedProduct.vatOut}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>

              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="combinedSingle">
                    Combined/Single?
                  </label>
                  <select
                    name="combinedSingle"
                    className="form-control form-control-sm"
                    Value={selectedProduct.combinedSingle ? selectedProduct.combinedSingle : ''}
                  // onChange={(e) => {
                  //   handleStockChange(e);
                  // }}
                  >
                    <option value={combSing}>{combSing === 'C' ? 'Combined' : 'Single'}</option>
                    <option value='S'>Single</option>
                    <option value='C'>Combined</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="catCode">
                    Weight*
                  </label>
                  <select
                    name="catCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.catCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={selectedProduct.catCode}>{selectedProduct.catCode === 'H' ? 'Heavy' : 'Light'}</option>
                    <option value="H">Heavy</option>
                    <option value="L">Light</option>
                  </select>
                </div>
              </Col>
            </Row>
            <Row>

            </Row>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockCatCode">
                    Stoke Category Code
                  </label>
                  <select
                    name="stockCatCode"
                    id="stockCatCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.stockCatCode ? selectedProduct.stockCatCode : ''}
                  // onChange={(e) => {
                  //   handleStockChange(e);
                  // }}
                  >
                    <option value={selectedProduct.stockCatCode}>{selectedProduct.stockCatCode}</option>
                    {/* <option value="10">10</option>
                    <option value="20">20</option> */}
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="cashClassCode">
                    Cash Pricing Category*
                  </label>
                  <select
                    name="cashClassCode"
                    id="cashClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.cashClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={selectedProduct.cashClassCode}>{selectedProduct.cashClassCode === 10 ? 'MOST ARTICLES' : selectedProduct.cashClassCode === 20 ? 'SOLAR ARTICLES - COMBINATION SYSTEMS' : selectedProduct.cashClassCode === 30 ? 'SOLAR ARTICLES - OTHER COMPONENTS' : 'SOLAR ARTICLES - PANELS'}</option>
                    <option value={10}>MOST ARTICLES</option>
                    <option value={20}>SOLAR ARTICLES - COMBINATION SYSTEMS</option>
                    <option value={30}>SOLAR ARTICLES - OTHER COMPONENTS</option>
                    <option value={40}>SOLAR ARTICLES - PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="hpClassCode">
                    Norm Hp Pricing Cat*
                  </label>
                  <select
                    name="hpClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.hpClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={selectedProduct.hpClassCode}>{selectedProduct.hpClassCode === 10 ? 'RADIOS, RECORDERS, TVS & SMALL ITEMS' : selectedProduct.hpClassCode === 20 ? 'FURNITURE, FRIDGES & BULKY' : selectedProduct.hpClassCode === 30 ? 'SOLAR ARTICLES - COMBINATIONS40WATTS' : selectedProduct.hpClassCode === 35 ? 'SOLAR ARTICLES -  COMBINATIONS 50WATTS+' : selectedProduct.hpClassCode === 40 ? 'SOLAR ARTICLES - COMPONENTS' : 'SOLAR ARTICLES - PANELS'}</option>
                    <option value={10}>RADIOS, RECORDERS, TVS & SMALL ITEMS</option>
                    <option value={20}>FURNITURE, FRIDGES & BULKY</option>
                    <option value={30}>SOLAR ARTICLES - COMBINATIONS40WATTS</option>
                    <option value={35}>SOLAR ARTICLES -  COMBINATIONS 50WATTS+</option>
                    <option value={40}>SOLAR ARTICLES - COMPONENTS</option>
                    <option value={50}>SOLAR ARTICLES - PANELS</option>

                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="csClassCode">
                    Checkoff Hp Pricing Cat*
                  </label>
                  <select
                    name="csClassCode"
                    id=""
                    className="form-control form-control-sm"
                    Value={selectedProduct.csClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={selectedProduct.csClassCode}>{selectedProduct.csClassCode === 10 ? 'RADIO, RECORDERS, TVS21 SHOP LEVEL' : selectedProduct.csClassCode === 20 ? 'FURNITURES, FRIDGES & BULKY  SHOP LEVEL' : selectedProduct.csClassCode === 25 ? 'RADIO, RECORDERS, TVS21 MOBILE SHOP' : selectedProduct.csClassCode === 30 ? 'FURNITURES, FRIDGES & BULKY  MOBILE SHOP' : selectedProduct.csClassCode === 35 ? 'SOLAR ARTICLES - COMBINATIONS 40WATTS' : selectedProduct.csClassCode === 40 ? 'SOLAR ARTICLES - COMBINATIONS 50+WATTS' : selectedProduct.csClassCode === 50 ? 'SOLAR ARTICLES COMPONENTS' : 'SOLAR ARTICLES PANELS'}</option>
                    <option value={10}>RADIO, RECORDERS, TVS21 SHOP LEVEL</option>
                    <option value={20}>FURNITURES, FRIDGES & BULKY  SHOP LEVEL</option>
                    <option value={25}>RADIO, RECORDERS, TVS21 MOBILE SHOP</option>
                    <option value={30}>FURNITURES, FRIDGES & BULKY  MOBILE SHOP</option>
                    <option value={35}>SOLAR ARTICLES - COMBINATIONS 40WATTS</option>
                    <option value={40}>SOLAR ARTICLES - COMBINATIONS 50+WATTS</option>
                    <option value={50}>SOLAR ARTICLES COMPONENTS</option>
                    <option value={60}>SOLAR ARTICLES PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="msClassCode">
                    Mobile Pricing Cat*
                  </label>
                  <select
                    name="msClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.msClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={selectedProduct.msClassCode}>{selectedProduct.msClassCode === 10 ? 'RADIO,RECORDERS,TVS & SMALL ARTICLES' : selectedProduct.msClassCode === 20 ? 'FURNITURE,FRIDGES & BULKY ARTICLES' : selectedProduct.msClassCode === 30 ? 'SOLAR ARTICLES - COMBINATIONS SMALL' : selectedProduct.msClassCode === 40 ? 'SOLAR ARTICLES -  COMBINATIONS HEAVY' : selectedProduct.msClassCode === 50 ? 'SOLAR ARTICLES - COMPONENTS' : 'SOLAR ARTICLES -PANELS'}</option>
                    <option value={10}>RADIO,RECORDERS,TVS & SMALL ARTICLES</option>
                    <option value={20}>FURNITURE,FRIDGES & BULKY ARTICLES</option>
                    <option value={30}>SOLAR ARTICLES - COMBINATIONS SMALL</option>
                    <option value={40}>SOLAR ARTICLES -  COMBINATIONS HEAVY</option>
                    <option value={50}>SOLAR ARTICLES - COMPONENTS</option>
                    <option value={60}>SOLAR ARTICLES -PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="panel">
                    Panel/Solar Article/Other*
                  </label>
                  <select
                    name="panel"
                    className="form-control form-control-sm"
                    Value={selectedProduct.panel}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={selectedProduct.panel}>
                      {selectedProduct.panel === 'P' ? 'Solar Panel' : selectedProduct.panel === 'S' ? 'Solar Article' : 'Other'}
                    </option>
                    <option value="O">Other</option>
                    <option value="P">Solar Panel</option>
                    <option value="S">Solar Article</option>

                  </select>
                </div>
              </Col>
              <Row>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="activeDormant">
                      Active/Dormant*
                    </label>
                    <select
                      name="activeDormant"
                      className="form-control form-control-sm"
                      Value={selectedProduct.activeDormant}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value={selectedProduct.panel}>{selectedProduct.activeDormant === 'A' ? 'Active' : 'Dormant'}</option>
                      <option value="A">Active</option>
                      <option value="D">Dormant</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="inoutStock">
                      In/Out of Stock*
                    </label>
                    <select
                      name="inoutStock"
                      className="form-control form-control-sm"
                      Value={selectedProduct.inoutStock}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value={selectedProduct.panel}>{selectedProduct.inoutStock === 'I' ? 'In Stock' : 'Out of Stock'}</option>
                      <option value="I">In Stock</option>
                      <option value="O">Out Of Stock</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="shnsh">
                      Stock Holding?*
                    </label>
                    <select
                      name="shnsh"
                      className="form-control form-control-sm"
                      Value={selectedProduct.shnsh}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value={selectedProduct.panel}>{selectedProduct.shnsh === 'S' ? 'Yes' : 'No'}</option>
                      <option value="S">Yes</option>
                      <option value="N">No</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="shnsh">
                      Single/Multiple Supplier*
                    </label>
                    <select
                      name="shnsh"
                      className="form-control form-control-sm"
                      Value={selectedProduct.shnsh}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value={selectedProduct.panel}>{selectedProduct.shnsh === 'S' ? 'Single' : 'Multiple'}</option>
                      <option value="S">Single</option>
                      <option value="N">Multiple</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}></Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="generateButton"></label>
                    <input
                      style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="genQuote"
                      name="genQuote"
                      value="Save Changes"
                      onClick={(e) => updateStock(e)}
                    />
                  </div>
                </Col>
              </Row>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ''
      )}

      {addStockModal === true ? (
        <Modal
          size="xl"
          show={addStockModal}
          onHide={() => {
            setAddStockModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Product Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="searSupplierButton"></label>
                  <input
                    style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                    type="button"
                    className="form form-control form-control-sm btn-sm btn-round"
                    id="searSupplierButton"
                    name="searSupplierButton"
                    value="Search Supplier"
                    onClick={() => showSearchSupplierModal()}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="searSupplierButton"></label>
                  <input
                    style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                    type="button"
                    className="form form-control form-control-sm btn-sm btn-round"
                    id="searSupplierButton"
                    name="searSupplierButton"
                    value="Search Product"
                    onClick={() => showProductsModal()}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockCode">
                    Product Code
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="pcode"
                    name="pcode"
                    readOnly="true"
                    value={pcode}
                    onChange={(e) => setPCode(e.target.value)}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="pname">
                    Product Name
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="pname"
                    name="pname"
                    readOnly="true"
                    value={pname}
                  //onChange={(e) => setPname(e.target.value)}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockCode">
                    Stock Code
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="stockCode"
                    name="stockCode"
                    value={newStockCode}
                    onChange={(e) => {
                      setNewStockCode(e.target.value);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="stockName">
                    Stock Name*
                  </label>
                  <input
                    type="text"
                    className="form form-control form-control-sm"
                    id="stockName"
                    name="stockName"
                    readOnly={false}
                    value={selectedProduct.stockName}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
            </Row>
            <Row>

              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="computerCost">
                    Supplier Cost*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="computerCost"
                    name="computerCost"
                    value={selectedProduct.computerCost}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="supplierDiscount">
                    Supplier Discount*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="supplierDiscount"
                    name="supplierDiscount"
                    value={selectedProduct.supplierDiscount}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="actualSupplierPrice">
                    Actual Supplier Price*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="actualSupplierPrice"
                    name="actualSupplierPrice"
                    value={selectedProduct.actualSupplierPrice}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatRate">
                    VAT Rate*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatRate"
                    name="vatRate"
                    value={selectedProduct.vatRate}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>

              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatrateInn">
                    VAT In*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatrateInn"
                    name="vatrateInn"
                    value={selectedProduct.vatrateInn}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
              <Col sm={1}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="vatOut">
                    VAT Out*
                  </label>
                  <input
                    type="number"
                    className="form form-control form-control-sm"
                    id="vatOut"
                    name="vatOut"
                    value={selectedProduct.vatOut}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  />
                </div>
              </Col>
            </Row>
            <Row>

              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="cashClassCode">
                    Cash Pricing Category*
                  </label>
                  <select
                    name="cashClassCode"
                    id="cashClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.cashClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={10}>MOST ARTICLES</option>
                    <option value={20}>SOLAR ARTICLES - COMBINATION SYSTEMS</option>
                    <option value={30}>SOLAR ARTICLES - OTHER COMPONENTS</option>
                    <option value={40}>SOLAR ARTICLES - PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="hpClassCode">
                    Norm Hp Pricing Cat*
                  </label>
                  <select
                    name="hpClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.hpClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={10}>RADIOS, RECORDERS, TVS & SMALL ITEMS</option>
                    <option value={20}>FURNITURE, FRIDGES & BULKY</option>
                    <option value={30}>SOLAR ARTICLES - COMBINATIONS40WATTS</option>
                    <option value={35}>SOLAR ARTICLES -  COMBINATIONS 50WATTS+</option>
                    <option value={40}>SOLAR ARTICLES - COMPONENTS</option>
                    <option value={50}>SOLAR ARTICLES - PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="csClassCode">
                    Checkoff Pricing Cat*
                  </label>
                  <select
                    name="csClassCode"
                    id=""
                    className="form-control form-control-sm"
                    Value={selectedProduct.csClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={10}>RADIO, RECORDERS, TVS21 SHOP LEVEL</option>
                    <option value={20}>FURNITURES, FRIDGES & BULKY  SHOP LEVEL</option>
                    <option value={25}>RADIO, RECORDERS, TVS21 MOBILE SHOP</option>
                    <option value={30}>FURNITURES, FRIDGES & BULKY  MOBILE SHOP</option>
                    <option value={35}>SOLAR ARTICLES - COMBINATIONS 40WATTS</option>
                    <option value={40}>SOLAR ARTICLES - COMBINATIONS 50+WATTS</option>
                    <option value={50}>SOLAR ARTICLES COMPONENTS</option>
                    <option value={60}>SOLAR ARTICLES PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="msClassCode">
                    Mobile Pricing Cat*
                  </label>
                  <select
                    name="msClassCode"
                    className="form-control form-control-sm"
                    Value={selectedProduct.msClassCode}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value={10}>RADIO,RECORDERS,TVS & SMALL ARTICLES</option>
                    <option value={20}>FURNITURE,FRIDGES & BULKY ARTICLES</option>
                    <option value={30}>SOLAR ARTICLES - COMBINATIONS SMALL</option>
                    <option value={40}>SOLAR ARTICLES -  COMBINATIONS HEAVY</option>
                    <option value={50}>SOLAR ARTICLES - COMPONENTS</option>
                    <option value={60}>SOLAR ARTICLES -PANELS</option>
                  </select>
                </div>
              </Col>
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="panel">
                    Panel/Solar Article/Other*
                  </label>
                  <select
                    name="panel"
                    className="form-control form-control-sm"
                    Value={selectedProduct.panel}
                    onChange={(e) => {
                      handleStockChange(e);
                    }}
                  >
                    <option value="O">Other</option>
                    <option value="P">Solar Panel</option>
                    <option value="S">Solar Article</option>

                  </select>
                </div>
              </Col>
              <Row>

                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="combinedSingle">
                      Combined/Single?
                    </label>
                    <select
                      name="combinedSingle"
                      className="form-control form-control-sm"
                      Value={selectedProduct.combinedSingle ? selectedProduct.combinedSingle : ''}
                    // onChange={(e) => {
                    //   handleStockChange(e);
                    // }}
                    >
                      <option value="S">Single</option>
                      <option value="C">Combined</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="catCode">
                      Weight*
                    </label>
                    <select
                      name="catCode"
                      className="form-control form-control-sm"
                      Value={selectedProduct.catCode}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="H">Heavy</option>
                      <option value="L">Light</option>

                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="activeDormant">
                      Active/Dormant*
                    </label>
                    <select
                      name="activeDormant"
                      className="form-control form-control-sm"
                      Value={selectedProduct.activeDormant}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="A">Active</option>
                      <option value="D">Dormant</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="inoutStock">
                      In/Out of Stock*
                    </label>
                    <select
                      name="inoutStock"
                      className="form-control form-control-sm"
                      Value={selectedProduct.inoutStock}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="I">In Stock</option>
                      <option value="O">Out Of Stock</option>
                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="shnsh">
                      Stock Holding?*
                    </label>
                    <select
                      name="shnsh"
                      className="form-control form-control-sm"
                      Value={selectedProduct.shnsh}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="N">No</option>
                      <option value="S">Yes</option>

                    </select>
                  </div>
                </Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="multipleSingle">
                      Single/Multiple Supplier*
                    </label>
                    <select
                      name="multipleSingle"
                      className="form-control form-control-sm"
                      Value={selectedProduct.multipleSingle}
                      onChange={(e) => {
                        handleStockChange(e);
                      }}
                    >
                      <option value="S">Single</option>
                      <option value="M">Multiple</option>
                    </select>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col sm={10}></Col>
                <Col sm={2}>
                  <div className="form-group fill pb-2">
                    <label className="lb-md" htmlFor="generateButton"></label>
                    <input
                      style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                      type="button"
                      className="form form-control form-control-sm btn-sm btn-round"
                      id="genQuote"
                      name="genQuote"
                      value="Add Stock Item"
                      onClick={(e) => addStockItem(e)}
                    />
                  </div>
                </Col>
              </Row>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ''
      )}

      {updateQuoteModal === true ? (
        <Modal
          size="lg"
          show={updateQuoteModal}
          onHide={() => {
            setUpdateQuoteModal(false);
            // setCustomer(initialState);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Update Price List</Modal.Title>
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
                                selected={firstDate}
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
                          <label className="lb-md" htmlFor="generateButton"></label>
                          <input
                            style={{ backgroundColor: '#454bad', color: 'white', fontSize: '20px' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="genQuote"
                            name="genQuote"
                            value="UPDATE PRICE"
                            onClick={() => updateStockQuote()}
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

      {selectProductModal === true ? (
        <Modal
          size="lg"
          show={selectProductModal}
          onHide={() => {
            setSelectProductModal(false);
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
                  columns={productsColumns}
                  data={fillProductInfo}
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
                      value={searchProductInfo}
                      onChange={(e) => setSearchProductInfo(e.target.value)}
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

      {jointStockCodesModal === true ? (
        <Modal
          size="xl"
          show={jointStockCodesModal}
          onHide={() => {
            setJointStockCodesModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Stocks</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={8} className="mt-md-4">
                <DataTable
                  columns={jointStockCodeColumns}
                  data={jointStockCodes}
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
              <Col sm={2}>
                <div className="form-group fill pb-2">
                  <label className="lb-md" htmlFor="generateButton"></label>
                  <input
                    style={{ backgroundColor: '#48b559', color: 'white', fontSize: '20px' }}
                    type="button"
                    className="form form-control form-control-sm btn-sm btn-round"
                    id="genQuote"
                    name="genQuote"
                    value="Add Stock Item"
                    onClick={() => showStockCodeModal()}
                  />
                </div>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
      ) : (
        ''
      )}

      {stockCodeModal === true ? (
        <Modal
          size="lg"
          show={stockCodeModal}
          onHide={() => {
            setStockCodeModal(false);
            // setCustomer(initialState);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Stock Codes</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className=" card p-3">
                <Card className="user-profile-list">
                  <Card.Body className="p-2">
                    <Row>
                      <Col sm={12}>
                        <DataTable
                          columns={StockCodeColumns}
                          data={fillStockInfo}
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
                              value={searchStockInfo}
                              onChange={(e) => setSearchStockInfo(e.target.value)}
                            />
                          }
                        ></DataTable>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
                    </Row>
                    <Row>
                      <Col sm={12}><p hidden={hideSuccess} style={{ color: 'green', fontSize: '10px' }}>{successMessage}</p></Col>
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

      {deleteCodeModal === true ? (
        <Modal
          size="md"
          show={deleteCodeModal}
          onHide={() => {
            setDeleteCodeModal(false);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Delete Code from Joint Stock Code</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col sm={12}>
                <div className="form-group fill pb-2">
                  <p>Are you Sure you want to delete the Stock Code from this Joint Stock Code?</p>
                </div>
              </Col>
            </Row>
            <Row>
              <Col sm={12}><p hidden={hideError} style={{ color: 'red', fontSize: '10px' }}>{errorMessage}</p></Col>
            </Row>
            <Row>
              <Col sm={12}><p hidden={hideSuccess} style={{ color: 'green', fontSize: '10px' }}>{successMessage}</p></Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button
              className="btn-danger"
              onClick={() => {
                deleteJointStockCode();
              }}
            >
              Yes, Proceed
            </Button>
          </Modal.Footer>
        </Modal>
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

export default SupplierSettings;
