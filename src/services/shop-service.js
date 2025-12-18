/* eslint-disable import/no-anonymous-default-export */
import axios from 'axios';
import authHeader from './auth-header';
import { API_URLU } from '../config/constant';

const getStocksByCmpId = (id, headOffice) => {
  return axios.get(API_URLU + 'order-stocks/' + id+'/'+headOffice, { headers: authHeader() });
};

const postReqHeader = (data) => {
  return axios.post(API_URLU + 'req-headers', data, { headers: authHeader() });
};

const postReqDetails = (data) => {
  return axios.post(API_URLU + 'req-details', data, { headers: authHeader() });
};

const postCatCode = (data) => {
  return axios.post(API_URLU + 'save-subcategories', data, { headers: authHeader() });
};


const getPendingReqHeaders = (id) => {
  return axios.get(API_URLU + 'pending-req-headers/' + id, { headers: authHeader() });
};

const reqHeaderInfo = (id) => {
  return axios.get(API_URLU + 'req-header-info/' + id, { headers: authHeader() });
};

const reqDetailsInfo = (id) => {
  return axios.get(API_URLU + 'req-details-info/' + id, { headers: authHeader() });
};

const getSubcateCode = (id, productCode) => {
  return axios.get(API_URLU + 'subcat-code/' + id+'/'+productCode, { headers: authHeader() });
};

const getCompanyProductSubCategories = (id) => {
  return axios.get(API_URLU + 'comp-products-subcat/' + id, { headers: authHeader() });
};

const getStockProductCat = (id, product) => {
  return axios.get(API_URLU + 'products-subcat/'+id + '/' + product, { headers: authHeader() });
};

const getRequisitionSummaryByYear = (year, usrId) => {
  return axios.get(API_URLU + 'requisition-summary/'+year + '/' + usrId, { headers: authHeader() });
};

const getReqOrderSummaryByYear = (year, usrId, cmpId) => {
  return axios.get(API_URLU + 'requisitions-req-summary/'+year + '/' + usrId+'/'+cmpId, { headers: authHeader() });
};

const getReqYears = (cmpId) => {
  return axios.get(API_URLU + 'requisition-years/' + cmpId, { headers: authHeader() });
};

const getMaxYear = (cmpId) => {
  return axios.get(API_URLU + 'max-req-year/' + cmpId, { headers: authHeader() });
};

const getPendingUserRequisitions = (id, cmpId) => {
  return axios.get(API_URLU + 'pending-user-requisitions/' + id+'/'+cmpId, { headers: authHeader() });
};

const getVerifiedUserRequisitions = (id, cmpId) => {
  return axios.get(API_URLU + 'verified-user-requisitions/' + id+'/'+cmpId, { headers: authHeader() });
};

const getApprovedUserRequisitions = (id, cmpId) => {
  return axios.get(API_URLU + 'approved-user-requisitions/' + id+'/'+cmpId, { headers: authHeader() });
};

const getReqShops = (id, cmpId) => {
  return axios.get(API_URLU + 'req-shops/' + id+'/'+cmpId, { headers: authHeader() });
};

const getVerificationStatus = (id) => {
  return axios.get(API_URLU + 'verification-status/' + id, { headers: authHeader() });
};

const getReqApprovalStatus = (rqhId, cmpId) => {
  return axios.get(API_URLU + 'req-approval-status/' + rqhId +'/'+cmpId, { headers: authHeader() });
};

const updateReqBeforeVerification = (data) => {
  return axios.get(
    API_URLU +
      'update-req-edit?cmpId=' +
      data.cmpId +
      '&rqhId=' +
      data.rqhId +
      '&reqReason=' +
      data.reqReason +
      '&rqdId=' +
      data.rqdId+
      '&action=' +
      data.action+
      '&costPrice=' +
      data.costPrice+
      '&cashPrice=' +
      data.cashPrice+
      '&hpPrice=' +
      data.hpPrice+
      '&quantityRequested=' +
      data.quantityRequested+
      '&remarks=' +
      data.remarks+
      '&subCatCode=' +
      data.subCatCode+
      '&subCatName=' +
      data.subCatName+
      '&user=' +
      data.user+
      '&stockCode=' +
      data.stockCode+
      '&oldOrderNumber='+data.oldOrderNumber,
    { headers: authHeader() }
  );
};

const cancelRequistion = (data) =>{
  return axios.get(
    API_URLU +
    'cancel-requisition?cmpId='+
    data.cmpId+
    '&rqhId='+
    data.rqhId+
    '&pReason='+
    data.pReason+
    '&user='+data.user,
    {headers:authHeader()}
  );
};

const getVerifyReq = (data) =>{
  return axios.get(
    API_URLU +
    'verify-requisition?cmpId='+
    data.cmpId+
    '&rqhId='+
    data.rqhId+
    '&user='+data.user+
    '&pRemarks='+
    data.pRemarks+
    '&rqdId= '+data.rqdId+
    '&itemRemarks='+data.itemRemarks,

    {headers:authHeader()}
  );
};

const updateReqDetails = (data) =>{
  return axios.get(
    API_URLU +
    'update-req-details?cmpId='+
    data.cmpId+
    '&rqdId='+
    data.rqdId+
    '&qtyApproved='+
    data.qtyApproved+
    '&comments='+data.comments,
    {headers:authHeader()}
  );
};

const approveRequisition = (data) =>{
  return axios.get(
    API_URLU +
    'approve-requisition?cmpId='+
    data.cmpId+
    '&rqhId='+
    data.rqhId+
    '&comments='+data.comments+
    '&user='+data.user+
    '&action='+data.action,
    {headers:authHeader()}
  );
};


const getUnapprovedDetails = (cmpId, rqhId) =>{
  return axios.get(
    API_URLU +
    'get-unapproved-details?cmpId='+
    cmpId+
    '&rqhId='+
    rqhId,
    {headers:authHeader()}
  );
};

const getStockSummary = (data) =>{
  return axios.get(
    API_URLU +
    'stock-summary?stockCode='+
    data.stockCode+
    '&shopNo='+
    data.shopNo+
    '&pastMonth='+
    data.pastMonth+
    '&pastYear='+
    data.pastYear+
    '&month='+
    data.month+
    '&year= '+data.year+
    '&cmpId='+data.cmpId,
    {headers:authHeader()}
  );
};

const getGlobalStockSummary=(cmpId, stockCode)=>{
  return axios.get(API_URLU+'stock-balances-per-branch?cmpId='+cmpId+'&stockCode='+stockCode, {headers:authHeader()});
}

const getStopContinueReq=(data)=>{
  return axios.get(
    API_URLU+'stop-continue-req?cmpId='+data.cmpId+
    '&stockCode='+data.stockCode+
    '&branchCode='+data.branchCode,
    {headers: authHeader()}
  );
};

const getAllCompanyShops = (id) => {
  return axios.get(API_URLU + 'all-company-shops/' + id, { headers: authHeader() });
};

const getAvaibleStocks = (id, code) => {
  return axios.get(API_URLU + 'get-available-stocks/' + id+'/'+code, { headers: authHeader() });
};

const getStockUnits = (id, branchCode, stockCode) => {
  return axios.get(API_URLU + 'get-stocks-units/' + id+'/'+branchCode+'/'+stockCode, { headers: authHeader() });
};


const postRequestHeader = (data)=>{
  return axios.post(API_URLU+'transfer-request-header',data, {headers:authHeader()});
};

const putRequestHeader = (id, data)=>{
  return axios.put(API_URLU+'transfer-request-header/'+id,data, {headers:authHeader()});
};

const postRequestDetails = (data)=>{
  return axios.post(API_URLU+'transfer-request-details',data, {headers:authHeader()});
};

const putRequestDetails = (id, data)=>{
  return axios.put(API_URLU+'transfer-request-details/'+id,data, {headers:authHeader()});
};


const getPendingTransferRequestHeaders= (cmpId, status)=>{
  return axios.get(
    API_URLU+'pending-transfer-request-headers/'+cmpId+'/'+status, {headers: authHeader()}
  );
}

const getPendingTransferRequestDetails= (cmpId, trhId)=>{
  return axios.get(
    API_URLU+'pending-transfer-request-details/'+cmpId+'/'+trhId, {headers: authHeader()}
  );
}

const getTransferRequestStatus=(cmpId, trhId)=>{
  return axios.get(
    API_URLU+'get-transfer-request-status/'+cmpId+'/'+trhId, {headers:authHeader()}
  );
}

const getTransferInvoiceNumber=(cmpId, branchCode)=>{
  return axios.get(
    API_URLU+'shop-transfer-invoice/'+cmpId+'/'+branchCode, {headers:authHeader()}
  );
}

const postTransferHeader = (data) => {
  return axios.post(API_URLU + 'shop-trans-header', data, { headers: authHeader() });
};

const postTransferDetails = (data) => {
  return axios.post(API_URLU + 'shop-trans-details', data, { headers: authHeader() });
};

const getRequestedItems =(cmpId, strId, stockCode)=>{
return axios.get(API_URLU+'get-requested-items/'+cmpId+'/'+strId+'/'+stockCode, {headers:authHeader()});
};

const isRequestPending =(data)=>{
  return axios.get(API_URLU+'is-request-pending?cmpId='+data.cmpId+
    '&stockCode='+data.stockCode+'&fromShop='+data.fromShop+'&toShop='+data.toShop, {headers:authHeader()});
  };

  const getCompanyDefaultAccounts=(cmpId)=>{
    return axios.get(API_URLU+'get-general-tran-codes/'+cmpId, {headers:authHeader()});
  }

  
  const getDefaultAccounts=(cmpId)=>{
    return axios.get(API_URLU+'company-defaults/'+cmpId, {headers:authHeader()});
  }



export default {
  getStocksByCmpId,
  postReqHeader,
  postReqDetails,
  getPendingReqHeaders,
  reqHeaderInfo,
  reqDetailsInfo,
  getSubcateCode,
  postCatCode,
  getCompanyProductSubCategories,
  getStockProductCat,
  getRequisitionSummaryByYear,
  getReqYears,
  getMaxYear,
  getPendingUserRequisitions,
  getReqShops,
  getReqOrderSummaryByYear,
  getVerificationStatus,
  updateReqBeforeVerification,
  cancelRequistion,
  getVerifyReq,
  getVerifiedUserRequisitions,
  getReqApprovalStatus,
  updateReqDetails,
  getUnapprovedDetails,
  approveRequisition,
  getStockSummary,
  getApprovedUserRequisitions,
  getStopContinueReq,
  getAllCompanyShops,
  getAvaibleStocks,
  postRequestHeader,
  postRequestDetails,
  getPendingTransferRequestHeaders,
  getPendingTransferRequestDetails,
  putRequestHeader,
  putRequestDetails,
  getTransferRequestStatus,
  getStockUnits,
  getTransferInvoiceNumber,
  postTransferHeader,
  postTransferDetails,
  getRequestedItems,
  isRequestPending,
  getCompanyDefaultAccounts,
  getDefaultAccounts,
  getGlobalStockSummary
};
