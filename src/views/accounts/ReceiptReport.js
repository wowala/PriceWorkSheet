import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import userService from '../../services/user-service';
import useAuth from '../../hooks/useAuth';
import { API_URLU } from '../../config/constant';
import axios from 'axios';
import filesaver from 'file-saver';

const ReceiptReport = (props) => {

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
    const [isApproving, setIsApproving]=useState(false);
    const [clientIdNumber, setClientIdNumber]=useState('');
    const [vatData, setVatDate]=useState([]);



    const failureHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
            icon: "error",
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
            icon: "success",
            confirmButtonColor: '#917917',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ok!',
        });
    };


    const getCompDetails = () => {
        userService.getCompById(props.data.cmpId)
            .then((re) => {
                setCompDetails(re.data);
            }).catch((e) => {

            });
    }

    
    const loadReceipt = () => {
        userService.getReceiptHeader(props.data.rhdId)
            .then((re) => {
                console.log(re.data);
                setReceiptHeader(re.data);
            }).catch((e) => {

            });
    }


    const ourCompanyBranches = () => {
        userService.getCompanyBranches(props.data.cmpId).
            then((re) => {
                setCompanyBranches(re.data);
            }).catch((e) => {
                console.log(e);
            });
    }

    useEffect(() => {
        loadReceipt();
        getCompDetails();
        ourCompanyBranches();
    }, []);

    useEffect(() => {
        userService.getAmountToWords(receiptHeader?.lcAmount)
            .then((re) => {
                if(receiptHeader?.lcAmount===0||receiptHeader?.lcAmount===''||receiptHeader?.lcAmount===null||receiptHeader?.lcAmount===undefined){
                    setAmountToWords('')
                }
                else{
                setAmountToWords(re.data);
                }
            }).catch((e) => {

            });
    }, [receiptHeader?.lcAmount, receiptHeader?.totalReceiptAmount]);

    useEffect(()=>{
        userService.getCLientIdNumber(receiptHeader?.custCode)
        .then((re)=>{
            setClientIdNumber(re.data);
        }).catch((e)=>{

        });
    },[receiptHeader?.custCode])

    const downloadReceipt = async (e) => {
        setIsApproving(true);
        let repname = 'receipt';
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
        let dateOfReceipt = moment(receiptHeader?.docDate).format('DD/MM/YYYY');
        let arr = companyBranches.filter(item => item.branchCode === receiptHeader?.branchCode);
        let branchname = arr[0]?.branchName;
        // var dat={
        //     cmpId:cmpId,
        //     reportFormat:repFormat,
        //     repName:repname,
        //     saleType:saleType,
        //     dateOfReceipt:dateOfReceipt
        // }
        let add =  compDetails?.postalAddress
        let cd = compDetails?.postalCode === null || compDetails?.postalCode === undefined || compDetails?.postalCode === '' ? '' : '-' + compDetails.postalCode;
        let twn = compDetails.town === null || compDetails.town === undefined || compDetails.town === '' ? '' : '  ' + compDetails.town;
        let toWords =receiptHeader?.lcAmount===0||receiptHeader?.lcAmount===''||receiptHeader?.lcAmount===null||receiptHeader?.lcAmount===undefined?'': receiptHeader?.currencyCode + ' ' + amountToWords + ' only.'

        var dat1 = {
            cmpId: props.data.cmpId,
            phyLocation: compDetails?.phyLocation,
            street: compDetails?.street,
            towm: compDetails?.towm,
            companyName: compDetails?.companyName,
            saleType: saleType,
            currencyCode: receiptHeader?.currencyCode,
            lcAmount: receiptHeader?.totalReceiptAmount,
            docNumber: receiptHeader?.tranCode + '-' + receiptHeader?.docNumber,
            postalAddress: add + cd + twn,
            telephone: compDetails?.telephone,
            cellphone1: compDetails?.cellphone1,
            email: compDetails?.email,
            repName: repname,
            repFormat: repFormat,
            dateOfReceipt: dateOfReceipt,
            branchName: receiptHeader?.branchCode + '-' + branchname,
            clientName: receiptHeader?.custName,
            clientAddress: receiptHeader?.payeeAddress,
            hpNumber: receiptHeader?.policyRiskReference,
            convertedWords: toWords,
            remarks: receiptHeader?.saleTranType,
            fax: compDetails?.fax,
            pin: compDetails?.pin,
            vatNo: compDetails?.vatNo,
            user: user?.username,
            idNumber:clientIdNumber,
            vatAmount:receiptHeader?.vatAmount,
            actualPrice:Number(receiptHeader?.totalReceiptAmount)-Number(receiptHeader?.vatAmount),
            vatRate:16,
            approvedBy:receiptHeader?.approvedBy,
            oldReceiptNo: receiptHeader?.oldReceiptNo
        }

        await userService
            .printReceipt(props.data.rhdId, dat1)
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
                        : window.open(API_URLU + `downloadReceiptPdf/${repname}.pdf`, '__blank'); setIsApproving(false);
                } else navigate(0);
                // navigate('/app/dashboard/analytics', { replace: true });
            })
            .catch((e) => {
                failureHandler({ title: 'Report Generation Failed!!', type: 'danger', text: 'Failed to download the repquired report' });
                setIsApproving(false);
            });
    }


    return (
        <React.Fragment>
            {user ? <Row>
                <Col sm={12}>
                    
                        
                        <input
                            style={{ backgroundColor: '#598766', color: 'white', fontSize: '14px' }}
                            type="button"
                            className="form form-control form-control-sm btn-sm btn-round"
                            id="searchToShopButton"
                            name="searchToShopButton"
                            value={isApproving ? 'Printing.....' : 'Print Receipt'}
                            onClick={(e) => downloadReceipt(e)}
                            disabled={isApproving}
                        />
                   
                </Col>
            </Row>
                : ''

            }
        </React.Fragment>
    )

};

export default ReceiptReport;