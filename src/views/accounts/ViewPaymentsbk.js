import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Button, Modal, Form } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import UserService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';
import DataTable from 'react-data-table-component';
import moment from 'moment';
import Swal from 'sweetalert2';
import { estilos } from '../../components/Widgets/estilos';
import '../../views/custom.scss';
import '../../views/custom.css';
import axios from 'axios';
import { API_URLU } from '../../config/constant';
import filesaver from 'file-saver';
import withReactContent from 'sweetalert2-react-content';
// import AsyncSelect from 'react-select/async';

const ViewPayments = () => {
  const [activeProfileTab, setActiveProfileTab] = useState('home');

  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';

  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const { user } = useAuth();
  const navigate = useNavigate();
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [isDiv, setIsDiv] = useState(true);
  const [isDiv1, setIsDiv1] = useState(false);
  const [paymentHeaders, setPaymentHeaders] = useState([]);
  const [invoiceHeaders, setInvoiceHeaders] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [paymentDetails, setPaymentDetails] = useState([]);
  const [searchPaymentInfo, setSearchPaymentInfo] = useState('');
  const [searchInvoiceInfo, setSearchInvoiceInfo] = useState('');
  const [particularsData, setParticularsData] = useState([]);
  const [chequeData, setChequeData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpen1, setIsOpen1] = useState(false);
  const [isOpen3, setIsOpen3] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [invoiceTranTypes, setInvoiceTranTypes] = useState([]);
  const [paymentTranTypes, setPaymentTranTypes] = useState([]);
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [mainAccounts, setMainAccounts] = useState([]);
  const [subAccounts, setSubAccounts] = useState([]);
  const [ourRefDetails, setOurRefDetails] = useState([]);
  const [customerBanks, setCustomerBanks] = useState([]);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [loading, setLoading] = useState(false);
  const [credit, setCredit] = useState('C');
  const [selectedValue, setSelectedValue] = useState(null);
  const [orderDetails, setOrderDetails] = useState([]);

  const [editPayment, setEditPayment] = useState({
    lcAmount: 0,
    fcAmount: 0,
    debitCreditFlag: '',
    accountCode: '',
    subaccountCode: '',
    departmentCode: '',
    currencyCode: '',
    branchCode: '',
    branchName: '',
    docReference: '',
    supplierName: ''
  });
  const [newPayment, setNewPayment] = useState([]);
  let errorMessages = [
    {
      id: 'NOPERIOD',
      title: 'No Period',
      message: 'No period has been set for the date specified in this transaction'
    },
    {
      id: 'FULLYUTILIZED',
      title: 'Fully Utilized',
      message: 'Bill/Invoice alrready fully utilized'
    },
    {
      id: 'NOSUBACCOUNT',
      title: 'No Subaccount',
      message: 'In the payment details section, you have used a control account. Please specify the corresponding sub accounts '
    },
    {
      id: 'NOCURRENT',
      title: 'No Current Period',
      message: 'No current period has been set in accounts setup'
    },
    {
      id: 'OVERLAPPING',
      title: 'Overlapping Periods',
      message: 'The date specified exists in more than one period in accounts setup'
    },
    {
      id: 'CLOSED',
      title: 'Period Closed',
      message: 'The period for the specified date has been closed in accounts setup'
    },
    {
      id: 'INVALID',
      title: 'Invalid Period',
      message: 'Invalid period for the date specified. Please check accounts setup'
    },

    {
      id: 'WRONGAMOUNTS',
      title: 'Unmatching Amounts',
      message: 'Local currency and foreign currency figures do not tally'
    },
    {
      id: 'MORECURRENT',
      title: 'More than One Current Period',
      message: 'More than one current period set. Unable to proceed'
    },

    {
      id: 'INSUFFICIENT',
      title: 'No Privileges',
      message: 'Insufficient priviledges to approve this transaction. Please contact your Systems Administrator'
    }
  ];

  const [paidAmount, setPaidAmount] = useState(editPayment.lcAmount || '');

  const [isOpen2, setIsOpen2] = useState(false);
  const [isCustom, setIsCustom] = useState(false);
  const [currPayH, setCurrPayH] = useState([]);
  const [selectedMainAccount, setSelectedMainAccount] = useState(null);

  const [newPaymentDetails, setNewPaymentDetails] = useState([
    {
      currencyCode: '',
      debitCreditFlag: '',
      fcAmount: '',
      lcAmount: ''
    }
  ]);

  const poDetailsCol = [
    {
      name: 'LPO No.',
      selector: (row) => row.po_NUMBER,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Item Code',
      selector: (row) => row.stock_CODE,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Item',
      selector: (row) => row.stock_NAME,
      sortable: true,
      width: '20rem'
    },
    {
      name: 'Shop No.',
      selector: (row) => row.branch_CODE,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Shop Name',
      selector: (row) => row.branch_NAME,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Qty',
      selector: (row) => row.quantity_APPROVED,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Unit Cost',
      selector: (row) =>
        row.unit_COST ? row.unit_COST.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Sub Total',
      selector: (row) =>
        row.unit_COST
          ? (row.unit_COST * row.quantity_APPROVED).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
          : '',
      sortable: true,
      width: '6rem'
    },
    {
      name: 'VAT',
      selector: (row) =>
        row.unit_COST
          ? (row.unit_COST * 0.16 * row.quantity_APPROVED).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
          : '',
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Total Cost (Incl Tax)',
      selector: (row) =>
        row.total_COST
          ? (row.total_COST * 0.16 + row.total_COST).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
          : '',
      sortable: true,
      width: '9rem'
    }
  ];

  const failureHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      icon: 'error',
      confirmButtonColor: '#f26d74',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ok!'
    });
  };

  const colOrder = [
    {
      name: 'Tran #',
      selector: (row) => row.tran_CODE,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Doc #',
      selector: (row) => row.doc_NUMBER,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Date',
      selector: (row) => moment(row.doc_DATE).format('DD-MMM-YYYY'),
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Invoice #',
      selector: (row) => row.phd_ID,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Reference',
      selector: (row) => row.doc_REFERENCE,
      sortable: true,
      width: '6rem'
    },
    {
      name: 'Main Account',
      selector: (row) => row.account_CODE,
      sortable: true,
      width: '7rem'
    },
    {
      name: 'Sub Account',
      selector: (row) => row.subaccount_CODE,
      sortable: true,
      width: '7rem'
    },
    {
      name: 'Currency',
      selector: (row) => row.currency_CODE,
      sortable: true,
      width: '5rem'
    },
    {
      name: 'Invoice Amount',
      selector: (row) =>
        row.lc_AMOUNT ? row.lc_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
      sortable: true,
      width: '7rem',
      style: { justifyContent: 'right', paddingRight: '20px' }
    },
    {
      name: 'Payee Name',
      selector: (row) => row.payee_NAME,
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Status',
      selector: (row) => row.approval_STATUS,
      sortable: true,
      width: '6rem',
      cell: (row) => {
        let statusText;
        let color;

        switch (row.approval_STATUS) {
          case 'A':
            statusText = 'Approved';
            color = 'green';
            break;
          case 'D':
            statusText = 'Declined';
            color = 'red';
            break;
          default:
            statusText = 'Pending';
            color = 'orange';
            break;
        }

        return <span style={{ color }}>{statusText}</span>;
      }
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            size="sm"
            className={`text-capitalize text-small mx-1`}
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              editPaymentDetails(row.phd_ID);
            }}
          >
            View
          </Button>
          <Button
            variant={'outline-primary'}
            size="sm"
            className={`text-capitalize text-small mx-1`}
            style={{
              fontSize: '10px',
              backgroundColor: row.approval_STATUS === 'A' || row.approval_STATUS === 'D' ? 'grey' : '#0000FF',
              color: 'white',
              cursor: row.approval_STATUS === 'A' || row.approval_STATUS === 'D' ? 'not-allowed' : 'pointer'
            }}
            onClick={() => {
              if (row.approval_STATUS !== 'A' && row.approval_STATUS !== 'D') {
                editPaymentDetails(row.phd_ID);
              }
            }}
            disabled={row.approval_STATUS === 'A' || row.approval_STATUS === 'D'}
          >
            Edit
          </Button>
          <Button
            variant={'outline-primary'}
            size="sm"
            className={`text-capitalize text-small mx-1 ${!row.approval_STATUS ? 'disabled' : ''} `}
            style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
            onClick={() => {
              editPaymentDetails(row.phd_ID);
              setIsOpen2(true)
            }}
          >
            Pay on Invoice
          </Button>
          <Button
            variant={'outline-primary'}
            size="sm"
            className={`text-capitalize text-small mx-1`}
            style={{ fontSize: '10px', backgroundColor: '#d3e3fd', color: '#000000' }}
            onClick={(e) => {
              printPaymentPDF(e, row, 'paymentsbk');
            }}
            disabled={loading}
          >
            Print Report
          </Button>
        </div>
      )
    }
  ];

  const PaymentParticulars = [
    {
      name: 'Main Account',
      selector: (row) => row.accountCode,
      sortable: true
    },
    {
      name: 'Sub Account',
      selector: (row) => row.subaccountCode,
      sortable: true
    },
    {
      name: 'Account Year',
      selector: (row) => row.accountYear,
      sortable: true
    },
    {
      name: 'Currency',
      selector: (row) => row.currencyCode,
      sortable: true
    },
    {
      name: 'Amount',
      selector: (row) =>
        row.lcAmount ? row.lcAmount.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'right', paddingRight: '30px' }
    }
  ];

  const ChequeDetails = [
    {
      name: 'Cheque Date',
      selector: (row) => moment(row.docDate).format('DD-MMM-YYYY : HH:MM'),
      sortable: true
    },
    {
      name: 'Cheque Amount',
      selector: (row) => row.fcAmount,
      sortable: true
    }
  ];

  const colPaymentDetails = [
    {
      name: 'Main Account',
      selector: (row, index) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: '1px', borderColor: '#436396' }}
            name="bank_NAME"
            value={editPayment.accountCode || newPayment.account_CODE || ''}
            onChange={(e) => handleInputChange1(e, index)}
            placeholder="Main Account"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Sub Account',
      selector: (row) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: '1px', borderColor: '#436396' }}
            name="account_NAME"
            value={editPayment.subaccountCode || newPayment.subaccount_CODE || ''}
            onChange={(e) => handleInputChange1(e, row)}
            placeholder="Subaccount"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Branch Code',
      selector: (row) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: '1px', borderColor: '#436396' }}
            value={editPayment.branchCode || newPayment.branch_CODE || ''}
            onChange={(e) => handleInputChange1(e, row)}
            name="currency"
            placeholder="Branch Code"
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Department Code',
      selector: (row) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: '1px', borderColor: '#436396' }}
            onChange={(e) => handleInputChange1(e, row)}
            name="currency"
            placeholder="Department Code"
            value={editPayment.departmentCode || newPayment.department_CODE || ''}
            readOnly
            required
          />
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Currency',
      selector: (row) => (
        <div>
          <input
            type="text"
            className="form-ins-input-s input1 readonly"
            style={{ border: '1px', borderColor: '#436396' }}
            name="currencyCode"
            value={editPayment.currencyCode || newPayment.currency_CODE || ''}
            onChange={(e) => handleInputChange1(e, row)}
            placeholder="Enter Currency"
            required
          />
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Amount',
      selector: (row, index) => (
        <div>
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ border: '1px', borderColor: '#436396' }}
            name="fcAmount"
            defaultValue={editPayment.fcAmount || newPayment.fc_AMOUNT || ''}
            onChange={(e) => {
              const newAmount = e.target.value;
              setNewPaymentDetails((prevDetails) =>
                prevDetails.map((detail, idx) => (idx === index ? { ...detail, fcAmount: newAmount } : detail))
              );
            }}
            placeholder="Enter Amount"
          />
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Local Amount',
      selector: (row, index) => (
        <div>
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ border: '1px', borderColor: '#436396' }}
            name="lcAmount"
            defaultValue={editPayment.lcAmount || newPayment.lc_AMOUNT || ''}
            onChange={(e) => {
              const newAmount = e.target.value;
              setNewPaymentDetails((prevDetails) =>
                prevDetails.map((detail, idx) => (idx === index ? { ...detail, lcAmount: newAmount } : detail))
              );
            }}
            placeholder="Enter Local Amount"
          />
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'DC/DR',
      selector: (row, index) => (
        <div>
          <Form.Select
            className="form-ins-input-s"
            name="debitCreditFlag"
            onChange={(e) => {
              const selectedOption = JSON.parse(e.target.value);
              setNewPaymentDetails((prevDetails) =>
                prevDetails.map((detail, idx) => (idx === index ? { ...detail, debitCreditFlag: selectedOption.code } : detail))
              );
            }}
          >
            <option value="">DEBIT/CREDIT</option>
            <option value={JSON.stringify({ code: 'D' })}>DEBIT</option>
            <option value={JSON.stringify({ code: 'C' })}>CREDIT</option>
          </Form.Select>
        </div>
      ),
      sortable: true,
      width: '12rem'
    },
    {
      name: 'Actions',
      cell: (row, index) => (
        <div>
          <i
            className="feather icon-trash"
            style={{ cursor: 'pointer', color: 'red', fontSize: '1.5rem' }}
            onClick={() => removeDetail(index)}
          >
            {' '}
          </i>
        </div>
      ),
      width: '9rem',
      ignoreRowClick: true,
      allowOverflow: true,
      button: true
    }
  ];

  const addNewPaymentDetail = () => {
    setNewPaymentDetails((prevDetails) => [
      ...prevDetails,
      {
        accountCode: '',
        accountName: '',
        subaccountCode: '',
        subaccountName: '',
        custRef: ''
      }
    ]);
  };

  const removeDetail = (index) => {
    const updatedPaymentDetails = newPaymentDetails.filter((_, i) => i !== index);
    setNewPaymentDetails(updatedPaymentDetails);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'lcAmount') {
      const parsedAmount = parseFloat(value) || 0;
      setPaidAmount(parsedAmount);
    }

    // setCurrPayH((prevState) => ({ ...prevState, [name]: value }));
    setEditPayment((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleInputChange1 = (e, index) => {
    const { name, value } = e.target;

    const updatedPaymentDetails = [...newPaymentDetails];

    if (!updatedPaymentDetails[index]) {
      console.error(`Invalid index for payment details`);
      return;
    }

    updatedPaymentDetails[index][name] = value;

    setNewPaymentDetails(updatedPaymentDetails);
  };

  async function fetchPaymentMethods() {
    try {
      const response = await UserService.getPaymentModes();
      setPaymentMethods(response.data);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  }

  async function fetchPaymentHeaders() {
    try {
      const response = await UserService.getPaymentHeaders();
      setPaymentHeaders(response.data);
    } catch (error) {
      console.error('Error fetching payment headers:', error);
    }
  }

  async function fetchInvoiceHeaders() {
    try {
      const response = await UserService.getInvoiceHeaders();
      setInvoiceHeaders(response.data);
      console.log(response.data)
    } catch (error) {
      console.error('Error fetching invoice headers:', error);
    }
  }

  const handleSelectedRowsChange = (state) => {
    const selectedPayment = state.selectedRows[0];
    setSelectedRows(state.selectedRows);

    if (selectedPayment) {
      UserService.getPaymentDetailsByHeaderId(selectedPayment.phd_ID)
        .then((response) => {
          const allItems = response.data;
          setParticularsData(allItems);
          setChequeData(allItems);
          setNewPayment(selectedPayment);
        })
        .catch((error) => {
          console.error('Error fetching payment details: ', error);
          setParticularsData([]);
          setChequeData([]);
        });
    } else {
      setParticularsData([]);
      setChequeData([]);
      setNewPayment([]);
    }
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    try {
      const phdId = editPayment.phdId;
      if (phdId) {
        await UserService.putPaymentHeaders(phdId, editPayment);
        await editPaymentDetails(phdId);
        const isPaymentDetailsSaved = await attachPaymentDetails(phdId);
        if (isPaymentDetailsSaved) {
          customAlert('Payment Details Saved Successfully', 'success');
          setIsOpen2(false);
        }
      } else {
        console.error('Error: Payment ID is undefined or invalid');
      }
    } catch (error) {
      console.error('Error saving payment header:', error);
    }
  };

  const handleChange = (e) => {
    setSearchPaymentInfo(e.target.value);
  };

  const handleAsyncChange = (value) => {
    setSelectedValue(value);
  };

  useEffect(() => {
    async function fetchSubAccounts(accountCode) {
      try {
        const response = await UserService.getSubAccounts({ accountCode });
        setSubAccounts(response.data);
      } catch (error) {
        console.error('Error fetching subaccounts:', error);
      }
    }

    if (selectedMainAccount && selectedMainAccount.hasSubAccounts) {
      fetchSubAccounts(selectedMainAccount.accountCode);
    } else {
      setSubAccounts([]);
    }
  }, [selectedMainAccount]);

  const handleMainAccountChange = async (e) => {
    const accountCode = e.target.value;
    setEditPayment((prevState) => ({
      ...prevState,
      accountCode: accountCode
    }));

    if (accountCode && cmpId) {
      try {
        const selectedMainAccount = mainAccounts.find((account) => account.accountCode === accountCode);

        setEditPayment((prevState) => ({
          ...prevState,
          accountCode: selectedMainAccount ? selectedMainAccount.accountCode : '',
          accountName: selectedMainAccount ? selectedMainAccount.accountName : ''
        }));

        const response = await UserService.getSubAccountsByMain({
          accountCode: accountCode,
          cmpId: cmpId
        });

        setSubAccounts(response.data);
      } catch (error) {
        console.error('Error fetching subaccounts:', error);
      }
    } else {
      setSubAccounts([]);
    }
  };

  const handleSubaccountChange = async (e) => {
    const selectedMsaId = e.target.value;
    const selectedOption = subAccounts.find((option) => option.msaId.toString() === selectedMsaId);

    if (selectedOption) {
      setEditPayment((prevState) => ({
        ...prevState,
        subaccountCode: selectedOption.subaccountCode,
        subaccountName: selectedOption.subaccountName
      }));
    } else {
      console.error('No matching subaccount');
    }
  };

  const fetchInvoiceBalance = async (phdId) => {
    try {
      const getBalance = { phdId };
      const res = await UserService.getInvoiceBalance(getBalance);
      return res.data;
    } catch (e) {
      customAlert(e, 'error');
      setLoading(false);
      return null;
    }
  };

  const createPaymentHeader = async (e, k) => {
    e.preventDefault();
    setLoading(true);

    const amountPaid = parseFloat(paidAmount || editPayment.lcAmount) || 0;

    if (amountPaid <= 0) {
      customAlert('Payment amount cannot be 0 or less', 'warning');
      setLoading(false);
    }

    try {
      let totalAmount = 0;
      let isValid = true;
      let balance = amountPaid;

      if (k === 'isCustom') {
        const fetchedBalance = await fetchInvoiceBalance(newPayment.phd_ID);
        if (fetchedBalance === null) return;
        balance = parseFloat(fetchedBalance) || 0;
        console.log('Balance', balance);

        if (amountPaid > balance) {
          customAlert(
            `Payment amount cannot exceed the remaining balance on the invoice. Remaining balance: ${balance.toFixed(2)}`,
            'warning'
          );
          setLoading(false);
          return;
        }
      }

      for (const detail of newPaymentDetails) {
        const { lcAmount: detailLcAmount, debitCreditFlag } = detail;
        const amount = parseFloat(detailLcAmount || 0) || 0;

        if (debitCreditFlag === 'D' && amount < 0) {
          customAlert('Debit amounts must be positive', 'warning');
          isValid = false;
          break;
        } else if (debitCreditFlag === 'C' && amount < 0) {
          customAlert('Credit amounts must be positive', 'warning');
          isValid = false;
          break;
        } else if (!['D', 'C'].includes(debitCreditFlag)) {
          customAlert('Each entry must be labeled as debit or credit', 'warning');
          isValid = false;
          break;
        }

        totalAmount += debitCreditFlag === 'D' ? amount : -amount;
      }

      if (!isValid) {
        customAlert('Invalid debit or credit entry. Ensure all amounts are positive and have the correct flag.', 'warning');
        setLoading(false);
        return;
      }

      if (totalAmount > balance) {
        customAlert(`Total amount of payment details exceeds the remaining balance. Remaining balance: ${balance.toFixed(2)}`, 'warning');
        setLoading(false);
        return;
      }

      if (totalAmount !== amountPaid) {
        customAlert(
          `Total amount of payment details (${totalAmount.toFixed(2)}) does not match the paid amount (${amountPaid.toFixed(2)}).`,
          'warning'
        );
        setLoading(false);
        return;
      }

      var data1 = {
        cmpId: cmpId,
        tranCode: currPayH.tranCode,
        docDate: moment().format('DD-MMM-YYYY'),
        accountYear: new Date().getFullYear()
      };
      UserService.getPaymentDocNumber(data1)
        .then((re) => {
          let msg = re.data;
          if (msg === 'EXHAUSTED' || msg === 'DUPLICATE DATES' || msg === 'NO SERIAL') {
            let err =
              msg === 'EXHAUSTED'
                ? 'You have exhausted your serial numbers'
                : msg === 'DUPLICATE DATES'
                ? 'You have more than one date specified for the selected tran code, doc date, and accout year'
                : 'No serial number specified for the selected tran code';
            customAlert(err, 'error');
            setLoading(false);
            return;
          } else {
            const name = 'docNumber';
            const value = msg;
            setEditPayment({ ...editPayment, [name]: value });

            const data = {
              cmpId: cmpId,
              accountYear: editPayment.accountYear || 1,
              tranCode: currPayH.tranCode,
              supplierName: editPayment.supplierName || newPayment.supplier_NAME,
              currencyCode: editPayment.currencyCode || newPayment.currency_CODE,
              docNumber: msg,
              docDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
              fcAmount: amountPaid,
              lcAmount: amountPaid,
              branchCode: editPayment.branchCode || newPayment.branch_CODE,
              departmentCode: editPayment.departmentCode || newPayment.department_CODE,
              subaccountCode: editPayment.subaccountCode || newPayment.subaccount_CODE,
              accountCode: editPayment.accountCode || newPayment.account_CODE,
              docReference: newPayment.doc_NUMBER,
              remarks: editPayment.remarks,
              modeofPayment: editPayment.paramCode || newPayment.mode_OF_PAYMENT,
              payeeName: editPayment.subaccountName || newPayment.payee_NAME,
              debitCreditFlag: credit,
              custRef: editPayment.custRef || newPayment.cust_REF,
              ourRef: editPayment.custRef || newPayment.cust_REF,
              invoicePhdId: newPayment.phd_ID === null ? 0 : newPayment.phd_ID === 'null' ? 0 : newPayment.phd_ID
            };

            UserService.postPaymentHeaders(data)
              .then((res) => {
                attachPaymentDetails(res.data.phdId);
                customAlert('Payment Details Saved Successfully', 'success');
                setIsOpen1(false);
                setIsOpen(false);
              })
              .catch((e) => {
                customAlert(e, 'error');
                setLoading(false);
              });
          }
        })
        .catch((e) => {
          customAlert(e, 'error');
          setLoading(false);
          return;
        });
    } catch (error) {
      console.error('Error creating payment header:', error);
      customAlert('Could not post payment headers due to an error', 'error');
    } finally {
      setLoading(false);
    }
  };

  const attachPaymentDetails = async (id) => {
    try {
      await Promise.all(
        newPaymentDetails.map(async (detail) => {
          const data = {
            pdtPhdId: id,
            cmpId: cmpId,
            accountYear: editPayment.accountYear || newPayment.account_YEAR,
            tranCode: editPayment.tranCode || newPayment.tran_CODE,
            docNumber: editPayment.docNumber || newPayment.doc_NUMBER,
            accountCode: editPayment.accountCode || newPayment.account_CODE,
            subaccountCode: editPayment.subaccountCode || newPayment.subaccount_CODE,
            departmentCode: editPayment.departmentCode || newPayment.department_CODE,
            currencyCode: editPayment.currencyCode || newPayment.currency_CODE,
            debitCreditFlag: detail.debitCreditFlag,
            fcAmount: detail.fcAmount,
            lcAmount: detail.lcAmount,
            remarks: editPayment.remarks || newPayment.remarks
          };

          await UserService.postPaymentDetails(data);
        })
      );
    } catch (error) {
      console.error('Error saving some payment details:', error);
      customAlert('Some payment details failed to save', 'error');
      throw error;
    }
  };

  const editPaymentDetails = async (phdId) => {
    setIsOpen3(true);
    try {
      const headerId = await UserService.getPaymentHeaderByHeaderId(phdId);

      if (headerId && headerId.data) {
        setEditPayment(headerId.data);
      }

      const details = await UserService.getPaymentDetailsByHeaderId(phdId);

      if (details && details.data) {
        const allItems = details.data;
        setParticularsData(allItems);
        setPaymentDetails(allItems);
      } else {
        setParticularsData([]);
        setPaymentDetails([]);
      }
    } catch (error) {
      console.error('Error fetching payment header or details:', error);

      setParticularsData([]);
      setPaymentDetails([]);
    }
  };

  const updateApprovalStatus = async (phdId, status, e) => {
    e.preventDefault();

    try {
      const detailsLcAmount = (Array.isArray(paymentDetails) ? paymentDetails : [])
        .filter((paymentDetail) => paymentDetail.pdtPhdId === phdId)
        .reduce((sum, paymentDetail) => sum + parseFloat(paymentDetail.lcAmount || 0), 0);

      const headerLcAmount = parseFloat(editPayment.lcAmount || 0);
      // if (status === 'A' && detailsLcAmount !== headerLcAmount) {
      if (status !== 'A') {
        customAlert('Approval failed: The Invoice amount must match the paid amount.', 'warning');
        return;
      }

      if (phdId) {
        let date1 = new Date(editPayment.docDate);
        let date2 = moment(date1).format('DD-MMM-YYYY');
        var data = {
          invoicePhdId: editPayment.invoicePhdId ? editPayment.invoicePhdId : 0,
          phdID: phdId,
          docDate: date2,
          cmpId: cmpId,
          user: user?.username,
          tranCode: editPayment.tranCode,
          lcAmount: editPayment.lcAmount,
          action: status
        };
        UserService.approvePaymentHeader(data)
          .then((res) => {
            let msg = res.data.trim();

            if (msg === 'SUCCESSFUL') {
              let m = status === 'A' ? 'Payment approved successfully' : 'Payment declined successfully';
              customAlert(m, 'success');
              setIsOpen1(false);
              setIsOpen(false);
              setIsOpen2(false);
            } else {
              let rq = errorMessages.filter((item) => item.id === msg);
              failureHandler({ title: rq[0].title, type: 'danger', text: rq[0].message });
            }
          })
          .catch((e) => {
            customAlert(e, 'error');
          });
        // await UserService.putPaymentHeaders(phdId, updatedPayment);
        // customAlert('Payment status updated successfully', 'success');
        // setIsOpen2(false);

        // if (status === 'A' && editPayment.invoicePhdId) {
        //   createGlHeader(phdId);
        // }
      } else {
        console.error('Error: Payment ID is undefined or invalid');
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      customAlert('Error saving payment status', 'error');
    }
  };

  const createGlHeader = async (phdId) => {
    try {
      const headerData = {
        paymentPhdId: phdId,
        cmpId: cmpId,
        accountYear: editPayment.accountYear,
        tranCode: editPayment.tranCode,
        docNumber: editPayment.docNumber,
        docDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
        calendarYear: moment().format('YYYY'),
        calendarMonth: moment().format('MM'),
        docReference: editPayment.remarks,
        tranDescription: editPayment.remarks,
        branchCode: editPayment.branchCode,
        departmentCode: editPayment.departmentCode,
        payeeName: editPayment.subaccountName,
        custRef: editPayment.custRef
      };

      const res = await UserService.postGltranHeaders(headerData);
      if (res && res.data && res.data.gthId) {
        const details = await UserService.getPaymentDetailsByHeaderId(phdId);
        if (details && details.data) {
          await Promise.all(details.data.map((detail) => attachGlDetails(res.data.gthId, detail)));
        }
      } else {
        customAlert('Invalid response received', 'error');
      }
    } catch (error) {
      console.error('Error creating GL header:', error);
      customAlert('Error creating GL header', 'error');
    }
  };

  const attachGlDetails = async (gthId, detail) => {
    try {
      const detailData = {
        gtdGthId: gthId,
        cmpId: cmpId,
        accountYear: editPayment.accountYear,
        tranCode: editPayment.tranCode,
        docNumber: editPayment.docNumber,
        docDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
        docReference: editPayment.remarks,
        accountCode: detail.accountCode,
        subaccountCode: detail.subaccountCode,
        departmentCode: editPayment.departmentCode,
        currencyCode: editPayment.currencyCode,
        calendarYear: moment().format('YYYY'),
        calendarMonth: moment().format('MM'),
        debitCreditFlag: detail.debitCreditFlag,
        fcAmount: detail.fcAmount,
        lcAmount: detail.lcAmount,
        payeeName: editPayment.payeeName,
        paymentPdtId: detail.paymentPdtId
      };

      await UserService.postGltranDetails(detailData);
      customAlert('Payment Details Saved Successfully', 'success');
      setIsOpen1(false);
      setIsOpen(false);
    } catch (error) {
      console.error('Error attaching GL details:', error);
      customAlert('GL Details Not Saved', 'error');
    }
  };

  const printPaymentPDF = async (e, row, name) => {
    e.preventDefault();
    var data = {
      reportFormat: 'pdf',
      repName: name,
      cmpId: cmpId,
      phdId: row.phd_ID
    };

    setLoading(true);

    await UserService.getPaymentReport(data)
      .then(async (response) => {
        if (response.data) {
          e.preventDefault();
          data.reportFormat === 'xlsx'
            ? await axios.get(API_URLU + `downloadpdf/${data.repName}.xlsx`, { responseType: 'arraybuffer' }).then((response) => {
                var blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                filesaver.saveAs(blob, `${data.repName}.xlsx`);
                customAlert('Your report has been generated successfully', 'success');
                setLoading(false);
              })
            : window.open(API_URLU + `downloadpdf/${data.repName}.pdf`, '__blank');
          setLoading(false);
        } else navigate(0);
      })
      .catch((e) => {
        setLoading(false);
        customAlert('Failed to download the required report', 'error');
      });
  };

  const showDetails = () => {
    setShowPaymentDetails(true);
  };

  useEffect(() => {
    fetchPaymentHeaders();
    fetchInvoiceHeaders();
    fetchInvoiceTranTypes();
    fetchPaymentTranTypes();
    fetchBranches();
    fetchDepartments();
    fetchCustomerBanks(cmpId);
    // fetchOurRefDetails();
    fetchPaymentMethods();
    fetchShopApprovedPos(cmpId, user?.id);
  }, [cmpId, user?.id]);

  useEffect(() => {
    const result = paymentHeaders.filter((item) => {
      if (!searchPaymentInfo.includes('\\')) {
        return (
          (item.tran_CODE && item.tran_CODE.toString().toLowerCase().match(searchPaymentInfo.toLowerCase())) ||
          (item.phd_ID && item.phd_ID.toString().toLowerCase().match(searchPaymentInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_CODE.toLowerCase().match(searchPaymentInfo.toLowerCase())) ||
          (item.payee_NAME && item.payee_NAME.toLowerCase().match(searchPaymentInfo.toLowerCase())) ||
          (item.mode_OF_PAYMENT && item.mode_OF_PAYMENT.toLowerCase().match(searchPaymentInfo.toLowerCase()))
        );
      } else {
        return '';
      }
    });
    setFilteredPayments(result);
  }, [paymentHeaders, searchPaymentInfo]);

  const handleChange1 = (e) => {
    setSearchInvoiceInfo(e.target.value);
  };

  useEffect(() => {
    const result = invoiceHeaders.filter((item) => {
      if (!searchInvoiceInfo.includes('\\')) {
        return (
          (item.tran_CODE && item.tran_CODE.toString().toLowerCase().match(searchInvoiceInfo.toLowerCase())) ||
          (item.phd_ID && item.phd_ID.toString().toLowerCase().match(searchInvoiceInfo.toLowerCase())) ||
          (item.supplier_NAME && item.supplier_CODE.toLowerCase().match(searchInvoiceInfo.toLowerCase())) ||
          (item.payee_NAME && item.payee_NAME.toLowerCase().match(searchInvoiceInfo.toLowerCase())) ||
          (item.mode_OF_PAYMENT && item.mode_OF_PAYMENT.toLowerCase().match(searchInvoiceInfo.toLowerCase()))
        );
      } else {
        return '';
      }
    });
    setFilteredInvoices(result);
  }, [invoiceHeaders, searchInvoiceInfo]);

  useEffect(() => {
    UserService.getPaymentHeaders()
      .then((res) => {
        setPaymentHeaders(res.data);
        setFilteredPayments(res.data);
      })
      .catch((e) => {
        customAlert('Could not find payment details', 'error');
      });
  }, []);

  useEffect(() => {
    UserService.getInvoiceHeaders()
      .then((res) => {
        setInvoiceHeaders(res.data);
        setFilteredInvoices(res.data);
      })
      .catch((e) => {
        customAlert('Could not find invoice details', 'error');
      });
  }, []);

  async function fetchInvoiceTranTypes() {
    try {
      const response = await UserService.getInvoiceTransactionCodes();
      setInvoiceTranTypes(response.data);
    } catch (error) {
      console.error('Error fetching Invoice transaction codes:', error);
    }
  }

  async function fetchPaymentTranTypes() {
    try {
      const response = await UserService.getPaymentTransactionCodes();
      setPaymentTranTypes(response.data);
    } catch (error) {
      console.error('Error fetching transaction codes:', error);
    }
  }

  async function fetchBranches() {
    try {
      const response = await UserService.getBranches();
      setBranches(response.data);
    } catch (error) {
      console.error('Error fetching transaction codes:', error);
    }
  }
  async function fetchDepartments() {
    try {
      const response = await UserService.getDepartments();
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching transaction codes:', error);
    }
  }

  async function fetchCustomerBanks(id) {
    try {
      const response = await UserService.getCustBank(id);
      setCustomerBanks(response.data);
    } catch (error) {
      console.error('Error fetching customer banks:', error);
    }
  }

  useEffect(() => {
    async function fetchMainAccounts() {
      try {
        const response = await UserService.getMainAccounts();
        setMainAccounts(response.data);
        console.log(response.data)
      } catch (error) {
        console.error('Error fetching Main Accounts:', error);
      }
    }
    fetchMainAccounts();
  }, []);

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w
    });
  };

  const fetchShopApprovedPos = (id, id2) => {
    var data = { cmpId: id, userId: id2, approvalStatus: 'APPROVED' };
    UserService.getPoHVW(data)
      .then((response) => {
        setOurRefDetails(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const filterColors = (inputValue) => {
    return ourRefDetails.filter(
      (i) =>
        i.po_NUMBER.toLowerCase().includes(inputValue.toLowerCase()) || i.supplier_NAME.toLowerCase().includes(inputValue.toLowerCase())
    );
  };

  const loadOptions = (inputValue, callback) => {
    setTimeout(() => {
      callback(filterColors(inputValue));
    }, 1000);
  };

  const getShopOrderD = (phd) => {
    var data = { cmpId: cmpId, userId: user?.id, approvalStatus: 'APPROVED', phdId: phd };
    UserService.getPoReportDetailsByPhd(data)
      .then((response) => {
        // console.log(response.data);
        setOrderDetails(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const createInvoceHeader = (e) => {
    e.preventDefault();
    var data1 = {
      cmpId: cmpId,
      tranCode: currPayH.tranCode,
      docDate: moment().format('DD-MMM-YYYY'),
      accountYear: new Date().getFullYear()
    };
    UserService.getPaymentDocNumber(data1)
      .then((re) => {
        let msg = re.data;
        if (msg === 'EXHAUSTED' || msg === 'DUPLICATE DATES' || msg === 'NO SERIAL') {
          let err =
            msg === 'EXHAUSTED'
              ? 'You have exhausted your serial numbers'
              : msg === 'DUPLICATE DATES'
              ? 'You have more than one date specified for the selected tran code, doc date, and accout year'
              : 'No serial number specified for the selected tran code';
          customAlert(err, 'error');
          setLoading(false);
          return;
        } else {
          const data = {
            cmpId: cmpId,
            accountYear: new Date().getFullYear(),
            tranCode: currPayH.tranCode,
            supplierName: editPayment.supplierName,
            currencyCode: 'KES',
            docNumber: msg,
            docDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
            // lcAmount: editPayment.lcAmount * 0.16 + editPayment.lcAmount,
            fcAmount:
              orderDetails.reduce((accumulator, current) => accumulator + current.total_COST, 0) +
              orderDetails.reduce((accumulator, current) => accumulator + current.total_COST * 0.16, 0),
            lcAmount:
              orderDetails.reduce((accumulator, current) => accumulator + current.total_COST, 0) +
              orderDetails.reduce((accumulator, current) => accumulator + current.total_COST * 0.16, 0),
            branchCode: editPayment.branchCode,
            departmentCode: editPayment.departmentCode,
            subaccountCode: editPayment.supplierCode,
            accountCode: currPayH.accountCode,
            docReference: editPayment.poNumber,
            remarks: currPayH.remarks,
            modeofPayment: editPayment.paramCode,
            payeeName: editPayment.supplierName,
            debitCreditFlag: 'C',
            custRef: currPayH.vInvNo,
            createdBy: user?.username
          };
          UserService.postPaymentHeaders(data)
            .then((res) => {
              console.log(res.data);
              attachInvoiceDetails(res.data);
              setIsOpen1(false);
              setIsOpen(false);
            })
            .catch((e) => {
              customAlert(e, 'error');
              setLoading(false);
            });
        }
      })
      .catch((e) => {
        customAlert(e, 'error');
        setLoading(false);
        return;
      });
  };

  const attachInvoiceDetails = async (res) => {
    try {
      await Promise.all(
        orderDetails.map(async (detail) => {
          const data = {
            pdtPhdId: res.phdId,
            cmpId: cmpId,
            accountYear: res.accountYear,
            tranCode: res.tranCode,
            docNumber: res.docNumber,
            docReference: res.docReference,
            accountCode: currPayH.otherAccountCode,
            subaccountCode: editPayment.supplierCode,
            currencyCode: res.currencyCode,
            debitCreditFlag: 'D',
            fcAmount: detail.total_COST * 0.16 + detail.total_COST,
            lcAmount: detail.total_COST * 0.16 + detail.total_COST,
            remarks: res.remarks
          };

          await UserService.postPaymentDetails(data);
        })
      );
      fetchInvoiceHeaders();
      customAlert('Invoice Saved Successfully', 'success');
      setIsOpen1(false);
      setIsOpen(false);
    } catch (error) {
      console.error('Error saving some payment details:', error);
      customAlert('Some payment details failed to save', 'error');
      throw error;
    }
  };

  console.log(newPaymentDetails);
  // console.log(particularsData);
  // console.log(orderDetails);

  return (
    <>
      <Card className="user-profile user-card mb-2">
        <Card.Body>
          <div className="user-about-block m-0">
            <div className="fieldset-frame-g2">
              <Row className="p-1">
                <Col
                  className={`legend text-secondary mt-3 p-2 mx-3 ${isDiv ? 'ins-capsule-g1' : 'ins-capsule-g2'}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setIsDiv(true);
                    setIsDiv1(false);
                    setSelectedRows([]);
                    setParticularsData([]);
                    setChequeData([]);
                  }}
                >
                  Supplier Invoice
                </Col>
                <Col
                  className={`legend text-secondary mt-3 p-2 mx-3 ${isDiv1 ? 'ins-capsule-g1' : 'ins-capsule-g2'}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setIsDiv1(true);
                    setIsDiv(false);
                    setSelectedRows([]);
                    setParticularsData([]);
                    setChequeData([]);
                  }}
                >
                  Payment
                </Col>
                <div hidden={isDiv}>
                  <Col>
                    <Row>
                      <Col className="text-start">
                        <Button
                          className="ins-btn-main-blue-lt"
                          onClick={() => {
                            setIsOpen(true);
                            setNewPaymentDetails([]);
                            setEditPayment([]);
                            setSelectedRows([]);
                            setParticularsData([]);
                            setChequeData([]);
                            setNewPayment([]);
                          }}
                          disabled={loading}
                        >
                          CreatePayment
                        </Button>
                      </Col>
                      <Col className="text-end">
                        <input
                          type="text"
                          className={`form-control form-control-sm`}
                          style={{ height: '5px' }}
                          placeholder="Search..."
                          autoFocus
                          value={searchPaymentInfo}
                          onChange={handleChange}
                        />
                      </Col>
                    </Row>
                  </Col>
                </div>
                <div hidden={isDiv1}>
                  <Col>
                    <Row>
                      <Col className="text-start">
                 
                          <Button
                            className="ins-btn-main-blue-lt"
                            onClick={() => {
                              setIsOpen1(true);
                              setNewPaymentDetails([]);
                              setEditPayment([]);
                            }}
                            disabled={loading}
                          >
                            New Invoice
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
                          onChange={handleChange1}
                        />
                      </Col>
                    </Row>
                  </Col>
                </div>
              </Row>
              <div hidden={isDiv1}>
                <Row>
                  <DataTable
                    columns={colOrder}
                    data={filteredInvoices}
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
                    onSelectedRowsChange={handleSelectedRowsChange}
                    selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                    // selectedRows={selectedRows}
                    customStyles={estilos}
                  ></DataTable>
                </Row>
              </div>
              <div hidden={isDiv}>
                <Row>
                  <DataTable
                    columns={colOrder}
                    data={filteredPayments}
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
                    onSelectedRowsChange={handleSelectedRowsChange}
                    selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                    // selectedRows={selectedRows}
                    customStyles={estilos}
                  ></DataTable>
                </Row>
              </div>
            </div>
          </div>
          <Row>
            <ul className="nav nav-tabs profile-tabs nav-fill mt-1" id="myTab" role="tablist">
              <li className="nav-item">
                <Link
                  to="#"
                  className={activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}
                  onClick={() => {
                    setActiveProfileTab('home');
                  }}
                  id="home-tab"
                >
                  <i className="feather icon-archived mr-2 px-2" />
                  Invoice Payments
                </Link>
              </li>
              <>
                <li className="nav-item">
                  <Link
                    to="#"
                    className={activeProfileTab === 'cheque-details' ? profileTabActiveClass : profileTabClass}
                    onClick={() => {
                      setActiveProfileTab('cheque-details');
                    }}
                    id="cheque-details"
                  >
                    <i className="feather icon-archived mr-2 px-2" />
                    Cheque Details
                  </Link>
                </li>
              </>
            </ul>
          </Row>
        </Card.Body>
      </Card>
      <div className="tab-content">
        <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    Invoice Payments
                  </div>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
        <div className={activeProfileTab === 'cheque-details' ? profilePanActiveClass : profilePanClass} id="cheque-details">
          <Card>
            <Card.Body>
              <Row className="">
                <div className="fieldset">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    Cheque Details
                  </div>

                  <DataTable
                    columns={ChequeDetails}
                    data={chequeData}
                    dense
                    fixedHeader
                    striped
                    bordered
                    // selectableRows
                    // selectableRowsSingle
                    // selectableRowsHighlight
                    // selectableRowSelected={defaultSelectedRows}
                    // onSelectedRowsChange={(row) => setCurr(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                    highlightOnHover
                    size="sm"
                    customStyles={estilos}
                    // conditionalRowStyles={rowStyle}
                  ></DataTable>
                </div>
              </Row>
            </Card.Body>
            <Card.Footer className="bg-primary"></Card.Footer>
          </Card>
        </div>
      </div>
      {/* new payment */}
      <Modal
        size="xl"
        show={isOpen}
        backdrop="static"
        onHide={() => {
          setIsOpen(false);
          setNewPaymentDetails([]);
          setEditPayment([]);
          setSelectedRows([]);
          setParticularsData([]);
          setChequeData([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">CreatePayment</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => createPaymentHeader(e, isCustom)}>
            <Row>
              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Select Transaction Code and Name
                  </label>
                  <Form.Select className="form-ins-input-s" name="tranCode" onChange={handleInputChange}>
                    <option value="">Select Transaction Code </option>
                    {paymentTranTypes.map((option, index) => (
                      <option key={`${option.tranCode}-${option.tranName}-${index}`} value={option.tranCode}>
                        {`${option.tranCode} - ${option.tranName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="order_DATE"
                    value={moment(new Date()).format('YYYY-MM-DD')}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              {selectedRows.length === 0 && (
                <Col md={5}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md" htmlFor="applicationDate">
                      <small className="text-danger">* </small> Bill/Invoice
                    </label>
                    <Form.Select
                      className="form-ins-input-s"
                      name="invoice"
                      onChange={(e) => {
                        try {
                          const selectedOption = e.target.value;

                          setIsCustom(selectedOption === 'custom');

                          if (selectedOption === 'custom') {
                            setEditPayment((prevState) => ({
                              ...prevState,
                              phdId: '',
                              invoicePhdId: '',
                              accountYear: '',
                              currencyCode: '',
                              docDate: '',
                              fcAmount: '',
                              lcAmount: '',
                              departmentCode: '',
                              branchCode: '',
                              remarks: '',
                              docReference: '',
                              modeofPayment: '',
                              payeeName: '',
                              custRef: '',
                              ourRef: '',
                              docNumber: '',
                              accountCode: '',
                              subaccountCode: ''
                            }));
                          } else {
                            const selectedInvoice = JSON.parse(selectedOption);
                            setEditPayment((prevState) => ({
                              ...prevState,
                              phdId: selectedInvoice.phd_ID || '',
                              invoicePhdId: selectedInvoice.phd_ID || '',
                              accountYear: selectedInvoice.account_YEAR || '',
                              currencyCode: selectedInvoice.currency_CODE || '',
                              docDate: selectedInvoice.doc_DATE || '',
                              fcAmount: selectedInvoice.fc_AMOUNT || '',
                              lcAmount: selectedInvoice.lc_AMOUNT || '',
                              departmentCode: selectedInvoice.department_CODE || '',
                              branchCode: selectedInvoice.branch_CODE || '',
                              remarks: selectedInvoice.remarks || '',
                              docReference: selectedInvoice.po_NUMBER || '',
                              modeofPayment: selectedInvoice.mode_OF_PAYMENT || '',
                              payeeName: selectedInvoice.subaccount_CODE || '',
                              custRef: selectedInvoice.cust_REF || '',
                              ourRef: selectedInvoice.our_REF || '',
                              docNumber: selectedInvoice.doc_NUMBER || '',
                              accountCode: selectedInvoice.account_CODE || '',
                              subaccountCode: selectedInvoice.subaccount_CODE || ''
                            }));
                          }
                        } catch (error) {
                          console.error('Error parsing selected option:', error);
                        }
                      }}
                    >
                      <option value="">Select Po Number</option>
                      <option value="custom">Custom Payment</option>
                      {invoiceHeaders.map((option) => (
                        <option key={option.phd_ID} value={JSON.stringify(option)}>
                          {`${option.phd_ID} - ${option.account_CODE} - ${option.currency_CODE} - ${option.fc_AMOUNT} - ${option.doc_NUMBER}`}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>
              )}

              <Col md={4}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Tran#
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="tranId"
                    placeholder="Tran ID"
                    value={currPayH.tranCode || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
              {!isCustom ? (
                <>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Doc #
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s input1 readonly"
                        name="currency"
                        placeholder="Doc #"
                        value={editPayment.docNumber || newPayment.doc_NUMBER || ''}
                        onChange={handleInputChange}
                        readOnly
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Currency
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s input1 readonly"
                        name="currency"
                        placeholder="Currency"
                        value={editPayment.currencyCode || newPayment.currency_CODE || ''}
                        onChange={handleInputChange}
                        readOnly
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Amount
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s input1"
                        name="fcAmount"
                        placeholder="Amount"
                        value={editPayment.fcAmount || newPayment.fc_AMOUNT || ''}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Local Amount
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s input1"
                        name="lcAmount"
                        placeholder="Local Amount"
                        value={editPayment.lcAmount || newPayment.lc_AMOUNT || ''}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">department</label>
                      <input
                        className="form-ins-input-s"
                        name="department Code"
                        rows="5"
                        placeholder="Department"
                        value={editPayment.departmentCode || newPayment.department_CODE || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Branch</label>
                      <input
                        className="form-ins-input-s"
                        name="branchCode"
                        rows="5"
                        placeholder="Branch Code"
                        value={editPayment.branchCode || newPayment.branch_CODE || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="applicationDate">
                        <small className="text-danger">* </small>Mode of payment
                      </label>
                      <Form.Select
                        className="form-ins-input-s"
                        name="paymentMode"
                        onChange={(e) => {
                          try {
                            const selectedOption = JSON.parse(e.target.value);
                            setEditPayment((prevState) => ({
                              ...prevState,
                              paramCode: selectedOption.paramCode || '',
                              paramDescription: selectedOption.paramDescription || ''
                            }));
                          } catch (error) {
                            console.error('Error parsing selected option:', error);
                          }
                        }}
                      >
                        <option value="">Mode of Payment</option>
                        {paymentMethods.map((option) => (
                          <option key={`${option.grpId}-${option.paramCode}`} value={JSON.stringify(option)}>
                            {`${option.paramCode} - ${option.paramDescription}`}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Doc #</label>
                      <input
                        className="form-ins-input-s"
                        name="docNo"
                        rows="5"
                        placeholder="Doc #"
                        value={editPayment.docNumber || newPayment.doc_NUMBER || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Main Account
                      </label>
                      <Form.Select className="form-ins-input-s" name="accountCode" onChange={handleMainAccountChange}>
                        <option value="">Select Main Account</option>
                        {mainAccounts.map((option, index) => (
                          <option key={`${option.accountCode}-${index}`} value={option.accountCode}>
                            {`${option.accountCode} - ${option.accountName}`}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                  {subAccounts.length > 0 && (
                    <Col md={3}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md">
                          <small className="text-danger">* </small>Sub Account
                        </label>
                        <Form.Select className="form-ins-input-s" name="subAccount" onChange={handleSubaccountChange}>
                          <option value="">Select Subaccount</option>
                          {subAccounts.map((option, index) => (
                            <option key={`${option.msaId}-${index}`} value={option.msaId}>
                              {`${option.subaccountCode} - ${option.subaccountName}`}
                            </option>
                          ))}
                        </Form.Select>
                      </div>
                    </Col>
                  )}
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Payee Address</label>
                      <input
                        className="form-ins-input-s"
                        name="payeeAddress"
                        rows="5"
                        placeholder="Payee Address"
                        value={editPayment.payeeAddress || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Our Ref</label>
                      <input
                        className="form-ins-input-s"
                        name="ourRef"
                        rows="5"
                        placeholder="Our ref"
                        value={editPayment.ourRef || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                </>
              ) : (
                <>
                  <Col md={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="applicationDate">
                        <small className="text-danger">* </small>Branch
                      </label>
                      <Form.Select
                        className="form-ins-input-s"
                        name="branchCode"
                        onChange={(e) => {
                          const selectedOption = branches.find((branches) => branches.branchCode === e.target.value);
                          if (selectedOption) {
                            setEditPayment((prevState) => ({
                              ...prevState,
                              branchCode: selectedOption.branchCode,
                              branchName: selectedOption.branchName
                            }));
                          }
                        }}
                      >
                        <option value=""> Branch Code </option>
                        {branches.map((option) => (
                          <option key={`${option.brnId}`} value={option.branchCode}>
                            {`${option.branchCode} - ${option.branchName}`}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="applicationDate">
                        <small className="text-danger">* </small>Department
                      </label>
                      <Form.Select
                        className="form-ins-input-s"
                        name="department"
                        onChange={(e) => {
                          const selectedOption = departments.find((dept) => dept.department_CODE === e.target.value);
                          if (selectedOption) {
                            setEditPayment((prevState) => ({
                              ...prevState,
                              departmentCode: selectedOption.department_CODE,
                              departmentName: selectedOption.department_NAME
                            }));
                          }
                        }}
                      >
                        <option value=""> Department Code </option>
                        {departments.map((option, index) => (
                          <option key={`${option.department_CODE}-${index}`} value={option.department_CODE}>
                            {`${option.department_CODE} - ${option.department_NAME}`}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="applicationDate">
                        <small className="text-danger">* </small>Mode of payment
                      </label>
                      <Form.Select
                        className="form-ins-input-s"
                        name="paymentMode"
                        onChange={(e) => {
                          try {
                            const selectedOption = JSON.parse(e.target.value);
                            setEditPayment((prevState) => ({
                              ...prevState,
                              paramCode: selectedOption.paramCode || '',
                              paramDescription: selectedOption.paramDescription || ''
                            }));
                          } catch (error) {
                            console.error('Error parsing selected option:', error);
                          }
                        }}
                      >
                        <option value="">Mode of Payment</option>
                        {paymentMethods.map((option) => (
                          <option key={`${option.grpId}-${option.paramCode}`} value={JSON.stringify(option)}>
                            {`${option.paramCode} - ${option.paramDescription}`}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Supplier
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="supplierName"
                        placeholder="Enter Supplier"
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Doc #
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="docNumber"
                        placeholder="Doc #"
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Currency
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="currencyCode"
                        placeholder="Currency"
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Amount
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="fcAmount"
                        placeholder="Amount"
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Local Amount
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="lcAmount"
                        placeholder="Local Amount"
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Main Account
                      </label>
                      <Form.Select className="form-ins-input-s" name="accountCode" onChange={handleMainAccountChange}>
                        <option value="">Select Main Account</option>
                        {mainAccounts.map((option, index) => (
                          <option key={`${option.accountCode}-${index}`} value={option.accountCode}>
                            {`${option.accountCode} - ${option.accountName}`}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                  {subAccounts.length > 0 && (
                    <Col md={3}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md">
                          <small className="text-danger">* </small>Sub Account
                        </label>
                        <Form.Select className="form-ins-input-s" name="subAccount" onChange={handleSubaccountChange}>
                          <option value="">Select Subaccount</option>
                          {subAccounts.map((option, index) => (
                            <option key={`${option.msaId}-${index}`} value={option.msaId}>
                              {`${option.subaccountCode} - ${option.subaccountName}`}
                            </option>
                          ))}
                        </Form.Select>
                      </div>
                    </Col>
                  )}
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Customer Ref</label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="custRef"
                        placeholder="Customer Ref"
                        value={editPayment.custRef || newPayment.cust_REF || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">
                        <small className="text-danger">* </small>Payee Name
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s input1 readonly"
                        name="accountName"
                        placeholder="Payee Name"
                        value={editPayment.subaccountName || newPayment.subaccount_NAME || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Payee Address</label>
                      <input
                        type="text"
                        className="form-ins-input-s"
                        name="payeeAddress"
                        placeholder="Payee Address"
                        value={editPayment.payeeAddress || newPayment.payee_ADDRESS || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                </>
              )}
              {!isCustom ? (
                <>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Remarks</label>
                      <textarea
                        className="form-ins-input-s"
                        name="remarks"
                        rows="5"
                        placeholder="Remarks"
                        style={{ resize: 'vertical' }}
                        value={editPayment.remarks || newPayment.remarks || ''}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                </>
              ) : (
                <>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md">Remarks</label>
                      <textarea
                        className="form-ins-input-s"
                        name="remarks"
                        rows="5"
                        placeholder="Remarks"
                        style={{ resize: 'vertical' }}
                        onChange={handleInputChange}
                      />
                    </div>
                  </Col>
                </>
              )}

              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>CR/DR
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="credit"
                    placeholder="DEBIT/CREDIT"
                    value="CREDIT"
                    readOnly
                    onChange={(e) => setCredit(e.target.value)}
                    data-save-value="C"
                    required
                  />
                </div>
              </Col>
            </Row>
            <Row className="mb-2">
              <Col>
                <div className="fieldset mt-2">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    Add Payment Details
                  </div>
                  <DataTable
                    columns={colPaymentDetails}
                    data={newPaymentDetails}
                    dense
                    fixedHeader
                    pagination
                    striped
                    bordered
                    highlightOnHover
                    size="sm"
                    paginationPerPage={5}
                    paginationRowsPerPageOptions={[5, 10, 15]}
                    customStyles={estilos}
                  ></DataTable>

                  <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                    <i className="feather icon-plus" style={{ cursor: 'pointer' }} onClick={addNewPaymentDetail}>
                      {' '}
                      <span className="txt">Add Payment Detail</span>
                    </i>
                  </div>
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <Button type="submit" className="ins-btn-main-blue-lt" disabled={loading}>
                  CreateNew Payment
                </Button>
              </Col>
              <Col></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* new invoice */}
      <Modal
        size="xl"
        show={isOpen1}
        backdrop="static"
        onHide={() => {
          setIsOpen1(false);
          setNewPaymentDetails([]);
          setEditPayment([]);
          setSelectedRows([]);
          setParticularsData([]);
          setChequeData([]);
          setOrderDetails([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">New Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => createInvoceHeader(e)}>
            <Row>
              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Invoice Type
                  </label>
                  <Form.Select className="form-ins-input-s" name="tranCode" onChange={(e) => setCurrPayH(JSON.parse(e.target.value))}>
                    <option value={editPayment.tranCode}>{editPayment.tranCode}</option>
                    {invoiceTranTypes.map((option, index) => (
                      <option key={`${option.tranCode}-${option.tranName}-${index}`} value={JSON.stringify(option)}>
                        {`${option.tranCode} - ${option.tranName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Processing Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="order_DATE"
                    value={moment(new Date()).format('YYYY-MM-DD')}
                    onChange={handleInputChange}
                    required
                    readOnly
                  />
                </div>
              </Col>
              <Col md={5}>
                <div className="form-group pb-2 fill" style={{ minHeight: 2 }}>
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Select Purchase Order No.
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="ourRef"
                    onChange={(e) => {
                      try {
                        const selectedOption = JSON.parse(e.target.value);
                        console.log(selectedOption);
                        setEditPayment((prevState) => ({
                          ...prevState,
                          accountYear: selectedOption.accountYear || '',
                          poNumber: selectedOption.po_NUMBER || '',
                          supplierCode: selectedOption.supplier_CODE || '',
                          supplierName: selectedOption.supplier_NAME || '',
                          currencyCode: selectedOption.currency_CODE || '',
                          fcAmount: selectedOption.total_COST || '',
                          lcAmount: selectedOption.total_COST || '',
                          branchCode: selectedOption.branch_CODE || '',
                          branchName: selectedOption.branch_NAME || '',
                          remarks: selectedOption.remarks || '',
                          payeeAddress: selectedOption.payeeAddress || '',
                          payeeName: selectedOption.payeeName || '',
                          custRef: selectedOption.custRef || '',
                          docNumber: selectedOption.docNumber || ''
                        }));
                        getShopOrderD(selectedOption.phd_ID);
                      } catch (error) {
                        console.error('Error parsing selected option:', error);
                      }
                    }}
                  >
                    <option value={editPayment.docReference}>
                      {editPayment.docReference}
                      {' - '}
                      {editPayment.payeeName}
                      {' - '}
                      {editPayment.lcAmount}
                    </option>
                    {ourRefDetails.map((option) => (
                      <option key={option.phd_ID} value={JSON.stringify(option)}>
                        {`${option.po_NUMBER} - ${option.supplier_NAME} - ${option.total_COST}`}
                      </option>
                    ))}
                  </Form.Select>
                  {/* <AsyncSelect
                        className="form-ins-input-s2"
                        cacheOptions
                        loadOptions={loadOptions}
                        defaultOptions
                        isClearable
                        value={selectedValue}
                        getOptionLabel={(e) => e.po_NUMBER + '  -  ' + e.supplier_NAME}
                        onChange={handleAsyncChange}
                        // styles={customStyles}
                      /> */}
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Branch
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="branchCode"
                    onChange={(e) => {
                      const selectedOption = branches.find((branches) => branches.branchCode === e.target.value);
                      if (selectedOption) {
                        setEditPayment((prevState) => ({
                          ...prevState,
                          branchCode: selectedOption.branchCode,
                          branchName: selectedOption.branchName
                        }));
                      }
                    }}
                  >
                    <option value={editPayment.branchCode}>
                      {editPayment.branchCode}
                      {' - '}
                      {editPayment.branchName}
                    </option>
                    {branches.map((option) => (
                      <option key={`${option.brnId}`} value={option.branchCode}>
                        {`${option.branchCode} - ${option.branchName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>

              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Department
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="department"
                    onChange={(e) => {
                      const selectedOption = departments.find((dept) => dept.department_CODE === e.target.value);
                      if (selectedOption) {
                        setEditPayment((prevState) => ({
                          ...prevState,
                          departmentCode: selectedOption.department_CODE,
                          departmentName: selectedOption.department_NAME
                        }));
                      }
                    }}
                  >
                    <option value=""> Department Code </option>
                    {departments.map((option, index) => (
                      <option key={`${option.department_CODE}-${index}`} value={option.department_CODE}>
                        {`${option.department_CODE} - ${option.department_NAME}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>

              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Tran#
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="tranId"
                    placeholder="Tran ID"
                    value={currPayH.tranCode || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Doc No.#
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="currency"
                    placeholder="Doc #"
                    value={editPayment.docNumber || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Currency
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="currency"
                    placeholder="Currency"
                    value={editPayment.currencyCode || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Amount
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="currency"
                    placeholder="Amount"
                    value={editPayment.fcAmount || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>

              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Vendor
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="supplierName"
                    placeholder="Supplier"
                    value={editPayment.supplierName || editPayment.payeeName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Total Amount
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="currency"
                    placeholder="Local Amount"
                    value={
                      editPayment.lcAmount
                        ? (editPayment.lcAmount * 0.16 + editPayment.lcAmount).toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                            minimumFractionDigits: 2
                          })
                        : '' || ''
                    }
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Main Account
                  </label>
                  <Form.Select className="form-ins-input-s" name="accountCode" onChange={handleMainAccountChange}>
                    <option value="">Select Main Account</option>
                    {mainAccounts.map((option, index) => (
                      <option key={`${option.accountCode}-${index}`} value={option.accountCode}>
                        {`${option.accountCode} - ${option.accountName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>

              {subAccounts.length > 0 && (
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Sub Account
                    </label>
                    <Form.Select className="form-ins-input-s" name="subAccount" onChange={handleSubaccountChange}>
                      <option value="">Select Subaccount</option>
                      {subAccounts.map((option, index) => (
                        <option key={`${option.msaId}-${index}`} value={option.msaId}>
                          {`${option.subaccountCode} - ${option.subaccountName}`}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>
              )}
            </Row>

            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Vendor Invoice No.
                  </label>
                  <input type="text" className="form-ins-input-s" name="vInvNo" onChange={handleInputChange} />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Invoce Date
                  </label>
                  <input type="date" className="form-ins-input-s" name="vInvDate" onChange={handleInputChange} />
                </div>
              </Col>

              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Consignment No.
                  </label>
                  <input type="text" className="form-ins-input-s" name="vConsignNo" onChange={handleInputChange} />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Consignment Date
                  </label>
                  <input type="date" className="form-ins-input-s" name="vConsignDate" onChange={handleInputChange} />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Payee Name
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s readonly"
                    name="payeeName"
                    value={editPayment.subaccountName || ''}
                    onChange={(e) => handleInputChange(e, setEditPayment)}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Customer Ref</label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="custRef"
                    placeholder="Customer Ref"
                    value={editPayment.custRef || ''}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>CR/DR
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="credit"
                    placeholder="DEBIT/CREDIT"
                    value="CREDIT"
                    readOnly
                    onChange={(e) => setCredit(e.target.value)}
                    data-save-value="C"
                    required
                  />
                </div>
              </Col>

              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Remarks</label>
                  <textarea
                    className="form-ins-input-s"
                    name="remarks"
                    rows="5"
                    placeholder="Remarks"
                    style={{ resize: 'vertical' }}
                    value={editPayment.remarks || ''}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>

            <hr className="my-2" />
            <Row>
              <Col>
                <div className="fieldset mt-2">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    Invoice Details
                  </div>
                  {orderDetails.length > 0 ? (
                    <DataTable
                      columns={poDetailsCol}
                      data={orderDetails}
                      dense
                      fixedHeader
                      pagination
                      striped
                      bordered
                      highlightOnHover
                      size="sm"
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                    ></DataTable>
                  ) : (
                    <DataTable
                      columns={PaymentParticulars}
                      data={particularsData}
                      dense
                      fixedHeader
                      striped
                      bordered
                      // selectableRows
                      // selectableRowsSingle
                      // selectableRowsHighlight
                      // selectableRowSelected={defaultSelectedRows}
                      // onSelectedRowsChange={(row) => setCurr(row)}
                      // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                      highlightOnHover
                      size="sm"
                      customStyles={estilos}
                      // conditionalRowStyles={rowStyle}
                    ></DataTable>
                  )}
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <Button type="submit" className="ins-btn-main-blue-lt">
                  Create New Invoice
                </Button>
              </Col>
              <Col></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {/* edit invoice */}
      <Modal
        size="xl"
        show={isOpen3}
        backdrop="static"
        onHide={() => {
          setIsOpen3(false);
          setNewPaymentDetails([]);
          setEditPayment([]);
          setSelectedRows([]);
          setParticularsData([]);
          setChequeData([]);
          setOrderDetails([]);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">New Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pagelblue">
          <form onSubmit={(e) => createInvoceHeader(e)}>
            <Row>
              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Invoice Type
                  </label>
                  <Form.Select className="form-ins-input-s" name="tranCode" onChange={(e) => setCurrPayH(JSON.parse(e.target.value))}>
                    <option value={editPayment.tranCode}>{editPayment.tranCode}</option>
                    {invoiceTranTypes.map((option, index) => (
                      <option key={`${option.tranCode}-${option.tranName}-${index}`} value={JSON.stringify(option)}>
                        {`${option.tranCode} - ${option.tranName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Processing Date
                  </label>
                  <input
                    type="date"
                    className="form-ins-input-s"
                    name="order_DATE"
                    value={moment(new Date()).format('YYYY-MM-DD')}
                    onChange={handleInputChange}
                    required
                    readOnly
                  />
                </div>
              </Col>
              <Col md={5}>
                <div className="form-group pb-2 fill" style={{ minHeight: 2 }}>
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Select Purchase Order No.
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="ourRef"
                    onChange={(e) => {
                      try {
                        const selectedOption = JSON.parse(e.target.value);
                        console.log(selectedOption);
                        setEditPayment((prevState) => ({
                          ...prevState,
                          accountYear: selectedOption.accountYear || '',
                          poNumber: selectedOption.po_NUMBER || '',
                          supplierCode: selectedOption.supplier_CODE || '',
                          supplierName: selectedOption.supplier_NAME || '',
                          currencyCode: selectedOption.currency_CODE || '',
                          fcAmount: selectedOption.total_COST || '',
                          lcAmount: selectedOption.total_COST || '',
                          branchCode: selectedOption.branch_CODE || '',
                          branchName: selectedOption.branch_NAME || '',
                          remarks: selectedOption.remarks || '',
                          payeeAddress: selectedOption.payeeAddress || '',
                          payeeName: selectedOption.payeeName || '',
                          custRef: selectedOption.custRef || '',
                          docNumber: selectedOption.docNumber || ''
                        }));
                        getShopOrderD(selectedOption.phd_ID);
                      } catch (error) {
                        console.error('Error parsing selected option:', error);
                      }
                    }}
                  >
                    <option value={editPayment.docReference}>
                      {editPayment.docReference}
                      {' - '}
                      {editPayment.payeeName}
                      {' - '}
                      {editPayment.lcAmount}
                    </option>
                    {ourRefDetails.map((option) => (
                      <option key={option.phd_ID} value={JSON.stringify(option)}>
                        {`${option.po_NUMBER} - ${option.supplier_NAME} - ${option.total_COST}`}
                      </option>
                    ))}
                  </Form.Select>
                  {/* <AsyncSelect
                        className="form-ins-input-s2"
                        cacheOptions
                        loadOptions={loadOptions}
                        defaultOptions
                        isClearable
                        value={selectedValue}
                        getOptionLabel={(e) => e.po_NUMBER + '  -  ' + e.supplier_NAME}
                        onChange={handleAsyncChange}
                        // styles={customStyles}
                      /> */}
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Branch
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="branchCode"
                    onChange={(e) => {
                      const selectedOption = branches.find((branches) => branches.branchCode === e.target.value);
                      if (selectedOption) {
                        setEditPayment((prevState) => ({
                          ...prevState,
                          branchCode: selectedOption.branchCode,
                          branchName: selectedOption.branchName
                        }));
                      }
                    }}
                  >
                    <option value={editPayment.branchCode}>
                      {editPayment.branchCode}
                      {' - '}
                      {editPayment.branchName}
                    </option>
                    {branches.map((option) => (
                      <option key={`${option.brnId}`} value={option.branchCode}>
                        {`${option.branchCode} - ${option.branchName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>

              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="applicationDate">
                    <small className="text-danger">* </small>Department
                  </label>
                  <Form.Select
                    className="form-ins-input-s"
                    name="department"
                    onChange={(e) => {
                      const selectedOption = departments.find((dept) => dept.department_CODE === e.target.value);
                      if (selectedOption) {
                        setEditPayment((prevState) => ({
                          ...prevState,
                          departmentCode: selectedOption.department_CODE,
                          departmentName: selectedOption.department_NAME
                        }));
                      }
                    }}
                  >
                    <option value=""> Department Code </option>
                    {departments.map((option, index) => (
                      <option key={`${option.department_CODE}-${index}`} value={option.department_CODE}>
                        {`${option.department_CODE} - ${option.department_NAME}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>

              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Tran#
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="tranId"
                    placeholder="Tran ID"
                    value={currPayH.tranCode || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Doc No.#
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="currency"
                    placeholder="Doc #"
                    value={editPayment.docNumber || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Currency
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="currency"
                    placeholder="Currency"
                    value={editPayment.currencyCode || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
              <Col md={0} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Amount
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="currency"
                    placeholder="Amount"
                    value={editPayment.fcAmount || ''}
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>

              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Vendor
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="supplierName"
                    placeholder="Supplier"
                    value={editPayment.supplierName || editPayment.payeeName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </Col>
              <Col md={2}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Total Amount
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="currency"
                    placeholder="Local Amount"
                    value={
                      editPayment.lcAmount
                        ? (editPayment.lcAmount).toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                            minimumFractionDigits: 2
                          })
                        : '' || ''
                    }
                    onChange={handleInputChange}
                    readOnly
                    required
                  />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>Main Account
                  </label>
                  <Form.Select className="form-ins-input-s" name="accountCode" onChange={handleMainAccountChange}>
                    <option value="">Select Main Account</option>
                    {mainAccounts.map((option, index) => (
                      <option key={`${option.accountCode}-${index}`} value={option.accountCode}>
                        {`${option.accountCode} - ${option.accountName}`}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </Col>

              {subAccounts.length > 0 && (
                <Col md={3}>
                  <div className="form-group pb-2 fill">
                    <label className="lb-md">
                      <small className="text-danger">* </small>Sub Account
                    </label>
                    <Form.Select className="form-ins-input-s" name="subAccount" onChange={handleSubaccountChange}>
                      <option value="">Select Subaccount</option>
                      {subAccounts.map((option, index) => (
                        <option key={`${option.msaId}-${index}`} value={option.msaId}>
                          {`${option.subaccountCode} - ${option.subaccountName}`}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>
              )}
            </Row>

            <Row>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Vendor Invoice No.
                  </label>
                  <input type="text" className="form-ins-input-s" name="vInvNo" onChange={handleInputChange} />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Invoce Date
                  </label>
                  <input type="date" className="form-ins-input-s" name="vInvDate" onChange={handleInputChange} />
                </div>
              </Col>

              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Consignment No.
                  </label>
                  <input type="text" className="form-ins-input-s" name="vConsignNo" onChange={handleInputChange} />
                </div>
              </Col>
              <Col md={3}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Consignment Date
                  </label>
                  <input type="date" className="form-ins-input-s" name="vConsignDate" onChange={handleInputChange} />
                </div>
              </Col>
            </Row>
            <Row>
              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md" htmlFor="oldordernumber">
                    <small className="text-danger"> </small>Payee Name
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s readonly"
                    name="payeeName"
                    value={editPayment.subaccountName || ''}
                    onChange={(e) => handleInputChange(e, setEditPayment)}
                    readOnly
                  />
                </div>
              </Col>
              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Customer Ref</label>
                  <input
                    type="text"
                    className="form-ins-input-s"
                    name="custRef"
                    placeholder="Customer Ref"
                    value={editPayment.custRef || ''}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>

              <Col md={3} hidden>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">
                    <small className="text-danger">* </small>CR/DR
                  </label>
                  <input
                    type="text"
                    className="form-ins-input-s input1 readonly"
                    name="credit"
                    placeholder="DEBIT/CREDIT"
                    value="CREDIT"
                    readOnly
                    onChange={(e) => setCredit(e.target.value)}
                    data-save-value="C"
                    required
                  />
                </div>
              </Col>

              <Col md={5}>
                <div className="form-group pb-2 fill">
                  <label className="lb-md">Remarks</label>
                  <textarea
                    className="form-ins-input-s"
                    name="remarks"
                    rows="5"
                    placeholder="Remarks"
                    style={{ resize: 'vertical' }}
                    value={editPayment.remarks || ''}
                    onChange={handleInputChange}
                  />
                </div>
              </Col>
            </Row>

            <hr className="my-2" />
            <Row>
              <Col>
                <div className="fieldset mt-2">
                  <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                    Invoice Details
                  </div>
                  {orderDetails.length > 0 ? (
                    <DataTable
                      columns={poDetailsCol}
                      data={orderDetails}
                      dense
                      fixedHeader
                      pagination
                      striped
                      bordered
                      highlightOnHover
                      size="sm"
                      paginationPerPage={5}
                      paginationRowsPerPageOptions={[5, 10, 15]}
                      customStyles={estilos}
                    ></DataTable>
                  ) : (
                    <DataTable
                      columns={PaymentParticulars}
                      data={particularsData}
                      dense
                      fixedHeader
                      striped
                      bordered
                      // selectableRows
                      // selectableRowsSingle
                      // selectableRowsHighlight
                      // selectableRowSelected={defaultSelectedRows}
                      // onSelectedRowsChange={(row) => setCurr(row)}
                      // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                      highlightOnHover
                      size="sm"
                      customStyles={estilos}
                      // conditionalRowStyles={rowStyle}
                    ></DataTable>
                  )}
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <Button type="submit" className="ins-btn-main-blue-lt">
                  Update Invoice
                </Button>
              </Col>

              <Col></Col>
            </Row>
          </form>
        </Modal.Body>
      </Modal>

      {isOpen2 === true ? (
        <Modal
          size="xl"
          show={isOpen2}
          onHide={() => {
            setIsOpen2(false);
            setSelectedRows([]);
            setParticularsData([]);
            setChequeData([]);
          }}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">View Invoice / Payment</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form onSubmit={handleSaveChanges}>
              <Row>
                <Row>
                  <Col md={2}>
                    <div className="form-group pb-2 fill ">
                      <label className="lb-md" htmlFor="shopNo">
                        <small className="text-danger"> </small>Year
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="accountYear"
                        value={editPayment.accountYear || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                      />
                    </div>
                  </Col>
                  <Col md={2}>
                    <div className="form-group pb-2 fill ">
                      <label className="lb-md" htmlFor="shopNo">
                        <small className="text-danger"> </small>Transaction Code
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="tranCode"
                        value={editPayment.tranCode || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col md={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="applicationDate">
                        <small className="text-danger"> </small>Date
                      </label>
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm readonly"
                        name="createdDate"
                        id="Date"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        value={editPayment.createdDate || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="branchName">
                        <small className="text-danger"> </small>Our Ref
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="ourRef"
                        value={editPayment.ourRef || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="branchName">
                        <small className="text-danger"> </small>Doc Number
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="pdocNumber"
                        value={editPayment.docNumber || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col md={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="oldordernumber">
                        <small className="text-danger"> </small>Branch
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="branchCode"
                        value={editPayment.branchCode || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col md={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="oldordernumber">
                        <small className="text-danger"> </small>Department
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="departmentCode"
                        value={editPayment.departmentCode || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col md={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="oldordernumber">
                        <small className="text-danger"> </small>Mode of Payment
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="modeOfPayment"
                        value={editPayment.modefPayment || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Col md={2}>
                    <div className="form-group pb-2 fill">
                      <label className="lb-md" htmlFor="oldordernumber">
                        <small className="text-danger"> </small>Tran #
                      </label>
                      <input
                        type="text"
                        className="form-ins-input-s readonly"
                        name="tranCode"
                        value={editPayment.tranCode || ''}
                        onChange={(e) => handleInputChange(e, setEditPayment)}
                        readOnly
                      />
                    </div>
                  </Col>
                  <Row>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Supplier
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="supplierName"
                          value={editPayment.supplierName || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Main Account
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="accountCode"
                          value={editPayment.accountCode || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Sub Account
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="subaccountcode"
                          value={editPayment.subaccountCode || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>currency
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="currencyCode"
                          value={editPayment.currencyCode || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Amount
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="fcAmount"
                          value={editPayment.fcAmount || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Local Amount
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="lcAmount"
                          value={editPayment.lcAmount || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Customer Ref
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="custRef"
                          value={editPayment.custRef || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Payee Name
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="payeeName"
                          value={editPayment.subaccountName || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Payee Address
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="payeeAddress"
                          value={editPayment.payeeAddress || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Remarks
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="remarks"
                          value={editPayment.remarks || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                    <Col md={2}>
                      <div className="form-group pb-2 fill">
                        <label className="lb-md" htmlFor="oldordernumber">
                          <small className="text-danger"> </small>Approval Status
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s readonly"
                          name="approvalStatus"
                          value={editPayment.approvalStatus || ''}
                          onChange={(e) => handleInputChange(e, setEditPayment)}
                          readOnly
                        />
                      </div>
                    </Col>
                  </Row>
                </Row>
              </Row>

              <Row>
                <Col>
                  <div>
                    {editPayment.approvalStatus === null ? (
                      <>
                        <Button
                          variant="outline-primary"
                          size="md"
                          className="text-capitalize text-small mx-1"
                          style={{ fontSize: '10px', backgroundColor: '#2dce89', color: 'white' }}
                          type="button"
                          onClick={(e) => updateApprovalStatus(editPayment.phdId, 'A', e)}
                          disabled={loading}
                        >
                          Approve
                        </Button>

                        <Button
                          variant="outline-primary"
                          size="md"
                          className="text-capitalize text-small mx-1"
                          style={{ fontSize: '10px', backgroundColor: '#ff2c2c', color: 'white' }}
                          type="button"
                          onClick={(e) => updateApprovalStatus(editPayment.phdId, 'D', e)}
                          disabled={loading}
                        >
                          Decline
                        </Button>
                      </>
                    ) : (
                      <div>
                        {editPayment.approvalStatus === 'A' ? (
                          <span style={{ color: 'green', fontWeight: 'bold' }}>Approved</span>
                        ) : (
                          <span style={{ color: 'red', fontWeight: 'bold' }}>Declined</span>
                        )}
                      </div>
                    )}
                    {showPaymentDetails && (
                      <Col>
                        <div className="fieldset mt-2">
                          <div className="legend text-secondary" style={{ fontSize: '10px' }}>
                            Payment Details
                          </div>
                          <DataTable
                            columns={colPaymentDetails}
                            data={newPaymentDetails}
                            dense
                            fixedHeader
                            pagination
                            striped
                            bordered
                            highlightOnHover
                            size="sm"
                            paginationPerPage={5}
                            paginationRowsPerPageOptions={[5, 10, 15]}
                            customStyles={estilos}
                          />
                          <div className="sticky-top py-md-2 pt-xl-4 text-primary">
                            <i className="feather icon-plus" style={{ cursor: 'pointer' }} onClick={addNewPaymentDetail}>
                              {' '}
                              <span className="txt">Add Payment Detail</span>
                            </i>
                          </div>
                        </div>
                        <Col>
                          <Button type="submit" className="ins-btn-main-blue-lt" disabled={loading}>
                            Add Payment
                          </Button>
                        </Col>
                      </Col>
                    )}
                  </div>
                </Col>
                <Col></Col>
              </Row>
            </form>
            <Row className="mt-3">
              <Col md={12}>
                <div className="fieldset">
                  <div className="legend text-dark" style={{ fontSize: '13px' }}>
                    Payment Details
                  </div>
                  <Row>
                    <Col sm={12}>
                      <DataTable
                        columns={PaymentParticulars}
                        data={particularsData}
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
                </div>
              </Col>
            </Row>
          </Modal.Body>
        </Modal>
      ) : (
        ''
      )}
    </>
  );
};

export default ViewPayments;
