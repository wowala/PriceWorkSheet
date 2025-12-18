import React, { useState, useEffect } from 'react';
import { Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import userService from '../../services/user-service';
import '../../views/custom.scss';
import useAuth from '../../hooks/useAuth';
import { API_URLU } from '../../config/constant';
import axios from 'axios';
import filesaver from 'file-saver';

const HpStatementReport = (props) => {
  //There are the props data from the screens that call this report

  //    var rctdata = {
  //     cmpId: cmpId,
  //     rhdId: row.selectedRows[0]?.rhdId,
  //     type: isCashBankReceipt ? 'C' : isHpDepositReceipt ? 'HD' : isHpInstalmentReceipt ? 'HI' : 'OTHER'
  // }

  const [receiptHeader, setReceiptHeader] = useState([]);
  const [compDetails, setCompDetails] = useState([]);
  const [amountToWords, setAmountToWords] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [companyBranches, setCompanyBranches] = useState([]);
  const [isApproving, setIsApproving] = useState(false);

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
  const successHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type,
      icon: 'success',
      confirmButtonColor: '#917917',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ok!'
    });
  };

  const getCompDetails = (id) => {
    userService
      .getCompById(id)
      .then((re) => {
        setCompDetails(re.data);
      })
      .catch((e) => {});
  };

  const loadReceipt = (id) => {
    userService
      .getReceiptHeader(id)
      .then((re) => {
        setReceiptHeader(re.data);
      })
      .catch((e) => {});
  };

  const ourCompanyBranches = (id) => {
    userService
      .getCompanyBranches(id)
      .then((re) => {
        setCompanyBranches(re.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    loadReceipt(props.data.rhdId);
    getCompDetails(props.data.cmpId);
    ourCompanyBranches(props.data.cmpId);
  }, [props.data.cmpId, props.data.rhdId, props.data.sshId]);

  useEffect(() => {
    userService
      .getAmountToWords(receiptHeader.totalReceiptAmount)
      .then((re) => {
        setAmountToWords(re.data);
      })
      .catch((e) => {});
  }, [receiptHeader.totalReceiptAmount]);

  const downloadReceipt = async (e) => {
    setIsApproving(true);
    let repname = 'Hp_Statement';
    let repFormat = 'pdf';
    //let repname = 'pricequote_new';
    let saleType = 'OTHER';
    if (props.data.type === 'C') {
      saleType = 'CASH SALE';
    }
    if (props.data.type === 'HD') {
      saleType = 'HP DESPOSIT';
    }
    if (props.data.type === 'HI') {
      saleType = 'HP INSTALMENT';
    }
    let dateOfReceipt = moment(receiptHeader.docDate).format('DD/MM/YYYY');
    let arr = companyBranches.filter((item) => item.branchCode === receiptHeader?.branchCode);
    let branchname = arr[0]?.branchName;
    // var dat={
    //     cmpId:cmpId,
    //     reportFormat:repFormat,
    //     repName:repname,
    //     saleType:saleType,
    //     dateOfReceipt:dateOfReceipt
    // }

    let add = compDetails?.postalAddress?.toUpperCase().split('BOX')[1]?.trim();
    let cd =
      compDetails.postalCode === null || compDetails.postalCode === undefined || compDetails.postalCode === ''
        ? ''
        : '-' + compDetails.postalCode;
    let twn = compDetails.town === null || compDetails.town === undefined || compDetails.town === '' ? '' : '  ' + compDetails.town;

    var dat1 = {
      cmpId: props.data.cmpId,
      phyLocation: compDetails?.phyLocation,
      street: compDetails?.street,
      towm: compDetails?.towm,
      companyName: compDetails?.companyName,
      postalAddress: add + cd + twn,
      telephone: compDetails?.telephone,
      cellphone1: compDetails?.cellphone1,
      email: compDetails?.email,
      repName: repname,
      branchName: props.data.branchName,
      clientName: props.data.clientName,
      hpNumber: props.data.hpNumber,
      sshId: props.data.sshId,
      repFormat: repFormat,
      agreementDate: props.data.agreementDate,
      fax: compDetails?.fax,
      pin: compDetails?.pin,
      vatNo: compDetails?.vatNo,
      user: user?.username,
      website: compDetails?.website,
      stockDescription: props.data.stockDescription,
      idNumber: props.hpDetails?.idNumber,
      arrears: props.hpDetails.arrears,
      installmentAmount: props.hpDetails.installmentAmount,
      depositAmount: props.hpDetails.depositAmount,
      installmentMonths: props.hpDetails.installmentMonths
    };
    await userService
      .printHpStatement(props.data.sshId, props.data.cmpId, props.data.custCode, props.data.hpId, props.data.hpNumber, dat1)
      .then(async (response) => {
        if (response.data) {
          e.preventDefault();
          repFormat === 'xlsx'
            ? await axios.get(API_URLU + `downloadReceiptPdf/${repname}.xlsx`, { responseType: 'arraybuffer' }).then((response) => {
                var blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                filesaver.saveAs(blob, `${repname}.xlsx`);
                successHandler({ title: 'Report Generated!!', type: 'success', text: 'Your report has been generated successfully' });
                setIsApproving(false);
              })
            : window.open(API_URLU + `downloadReceiptPdf/${repname}.pdf`, '__blank');
          setIsApproving(false);
        } else navigate(0);
        // navigate('/app/dashboard/analytics', { replace: true });
      })
      .catch((e) => {
        failureHandler({ title: 'Report Generation Failed!!', type: 'danger', text: 'Failed to download the repquired report' });
        setIsApproving(false);
      });
  };

  return (
    <React.Fragment>
      {user ? (
        <Row>
          <Col sm={12}>
            <input
              style={{ backgroundColor: '#598766', color: 'white', fontSize: '14px' }}
              type="button"
              className="form form-control form-control-sm btn-sm btn-round"
              id="searchToShopButton"
              name="searchToShopButton"
              value={isApproving ? 'Printing.....' : !props.hpDetails?.idNumber ? 'Loading Report Data.....' : 'Print Statement'}
              onClick={(e) => downloadReceipt(e)}
              disabled={isApproving || !props.hpDetails?.idNumber}
            />
          </Col>
        </Row>
      ) : (
        ''
      )}
    </React.Fragment>
  );
};

export default HpStatementReport;
