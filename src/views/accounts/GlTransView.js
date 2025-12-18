import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Row, Col, Button, Modal, Form } from 'react-bootstrap';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import '../../views/custom.scss';
import DataTable from 'react-data-table-component';
import { estilos } from '../../components/Widgets/estilos';
import useAuth from '../../hooks/useAuth';
import Select from "react-select";


import UserService from '../../services/user-service';

const GlTransView = () => {
    const cmpId = JSON.parse(localStorage.getItem('cmpId'));
    const [transViewData, setTransViewData] = useState([]);
    const [transViewIdData, setTransViewIdData] = useState([]);
    const [isOpen1, setIsOpen1] = useState(false);
    const [searchTransViewData, setSearchTransViewData] = useState('');
    const [filteredTransView, setFilteredTransView] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalRows, setTotalRows] = useState(10000);
    const [perPage, setPerPage] = useState(12);
    const [currentPage, setCurrentPage] = useState(1);

    const TransViewCol = [
        {
            name: 'Tran No#',
            selector: (row) => row.tran_CODE,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Transaction Description',
            selector: (row) => row.tran_DESCRIPTION,
            sortable: true,
            width: '11rem'
        },
        {
            name: 'Doc No#',
            selector: (row) => row.doc_NUMBER,
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Doc Reference',
            selector: (row) => row.doc_REFERENCE,
            sortable: true,
            width: '10rem'
        },
        {
            name: 'Year',
            selector: (row) => row.doc_YEAR,
            sortable: true,
            width: '3rem'
        },
        {
            name: 'Month',
            selector: (row) => row.doc_MONTH,
            sortable: true,
            width: '4rem'
        },
        {
            name: 'Period',
            selector: (row) => row.doc_PERIOD,
            sortable: true,
            width: '4rem'
        },
        {
            name: 'Date',
            selector: (row) => (row.doc_DATE ? moment(row?.doc_DATE).format('DD-MM-YYYY') : ''),
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Account',
            selector: (row) => row.account_CODE,
            sortable: true,
            width: '5rem'
        },
        {
            name: ' Account Name',
            selector: (row) => row.account_NAME,
            sortable: true,
            width: '10rem'
        },
        {
            name: 'Sub Account',
            selector: (row) => row.subaccount_CODE,
            sortable: true,
            width: '6rem'
        },
        {
            name: 'Sub Account Name',
            selector: (row) => row.subaccount_NAME,
            sortable: true,
            width: '12rem'
        },
        {
            name: 'Debit',
            selector: (row) =>
                row.debit_AMOUNT ? row.debit_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
            sortable: true,
            width: '5rem'
        },
        {
            name: 'Credit',
            selector: (row) =>
                row.credit_AMOUNT ? row.credit_AMOUNT.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '',
            sortable: true,
            width: '5rem',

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
                            viewTrans(cmpId, row.gtd_ID);
                        }}
                    >
                        View
                    </Button>
                </div>
            )
        }
    ];

    const fetchGlTransView = async (id, id1, id2) => {
        setLoading(true);
        var data = { id: id, offset: id1, pageSize: id2 };
        console.log(data);
        await UserService.getGlTransViewCmpId(data)
            .then((response) => {
                setTransViewData(response.data);
                console.log(transViewData);
                setTotalRows(response.data.length);
                setLoading(false);
            })
            .catch((e) => {
                console.log(e);
                setLoading(false);
            });
    };

    const fillGlTransView = async (id) => {
        setLoading(true);
        var data = { id: cmpId, docNumber: id.toUpperCase(), offset: 1, pageSize: perPage };
        if (!id) {
            fetchGlTransView(cmpId, 1, perPage);
        }
        await UserService.getGlTransViewCmpIdandDocNumber(data)
            .then((response) => {
                setTransViewData(response.data);
                // setTotalRows(response.data.length);
                setLoading(false);
            })
            .catch((e) => {
                console.log(e);
                setLoading(false);
            });
    };

    const handlePageChange = (page) => {
        var data = { id: cmpId, offset: page, pageSize: perPage };
        fetchGlTransView(data);
        setCurrentPage(page);
    };

    const handlePerRowsChange = async (newPerPage, page) => {
        var data = { id: cmpId, offset: page, pageSize: newPerPage };
        fetchGlTransView(data);
        setPerPage(newPerPage);
    };

    useEffect(() => {
        fetchGlTransView(cmpId, currentPage, perPage);
    }, [cmpId, currentPage, perPage]);


    const viewTrans = async (cmpId, gtd_ID) => {
        try {
            const trans = await UserService.getGlTransViewId(cmpId, gtd_ID);

            if (trans && trans.data) {
                setTransViewIdData(trans.data);
                setIsOpen1(true);
            }

        } catch (error) {
            console.error('Error fetching Trans:', error);

            setTransViewIdData([]);
        }
    };

    useEffect(() => {
        const result = transViewData.filter((item) => {
            if (!searchTransViewData.includes('\\')) {
                return (
                    (item.doc_MONTH && item.doc_MONTH.toString().toLowerCase().match(searchTransViewData.toLowerCase())) ||
                    (item.doc_YEAR && item.doc_YEAR.toString().toLowerCase().match(searchTransViewData.toLowerCase())) ||
                    (item.doc_PERIOD && item.doc_PERIOD.toLowerCase().match(searchTransViewData.toLowerCase())) ||
                    (item.doc_DATE && item.doc_DATE.toLowerCase().match(searchTransViewData.toLowerCase())) ||
                    (item.subaccount_NAME && item.subaccount_NAME.toLowerCase().match(searchTransViewData.toLowerCase())) ||
                    (item.tran_CODE && item.tran_CODE.toString().toLowerCase().match(searchTransViewData.toLowerCase())) ||
                    (item.tran_DESCRIPTION && item.tran_DESCRIPTION.toString().toLowerCase().match(searchTransViewData.toLowerCase())) ||
                    (item.doc_NUMBER && item.doc_NUMBER.toString().toLowerCase().match(searchTransViewData.toLowerCase())) ||
                    (item.doc_REFERENCE && item.doc_REFERENCE.toString().toLowerCase().match(searchTransViewData.toLowerCase()))
                );
            } else {
                return '';
            }
        });
        setFilteredTransView(result);
    }, [transViewData, searchTransViewData]);

    const customAlert = (v, w) => {
        Swal.fire({
            text: v,
            icon: w
        });
    };

    const defaultSelectedRows = useCallback((row, index) => {
        return row[0] === index;
    }, []);

    const handleChange = (e) => {
        setSearchTransViewData(e.target.value);
    };


    return (
        <React.Fragment>
            <div className="fieldset-frame-g2">

                {/* <DataTable
                    columns={TransViewCol}
                    data={filteredTransView}
                    progressPending={loading}
                    dense
                    fixedHeader
                    pagination
                    paginationPerPage={10}
                    paginationRowsPerPageOptions={[10, 20, 30]}
                    striped
                    bordered
                    selectableRows
                    selectableRowsSingle
                    selectableRowsHighlight
                    selectableRowSelected={defaultSelectedRows}
                    // onSelectedRowsChange={(row) => queryPoInfo(row)}
                    // onRowClicked={(row) => {setCurrId(row.hdeskId); setCurrPending(row)}}
                    highlightOnHover
                    size="sm"
                    // paginationPerPage={5}
                    // paginationRowsPerPageOptions={[5, 10, 15]}
                    subHeader
                    subHeaderComponent={
                        <Row>
                            <Col>
                                <input
                                    type="text"
                                    className={`form-control form-control-sm mx-6`}
                                    style={{ height: '5px', width: '100%' }}
                                    placeholder="Search..."
                                    autoFocus
                                    value={searchTransViewData}
                                    onChange={handleChange}
                                />
                            </Col>
                        </Row>
                    }
                    customStyles={estilos}
                // conditionalRowStyles={rowStyle}
                // subHeader
                // subHeaderComponent={

                // }
                ></DataTable> */}
                <DataTable
                    columns={TransViewCol}
                    data={transViewData}
                    progressPending={loading}
                    dense
                    fixedHeader
                    pagination
                    paginationServer
                    paginationTotalRows={totalRows}
                    paginationDefaultPage={currentPage}
                    paginationPerPage={perPage}
                    onChangeRowsPerPage={handlePerRowsChange}
                    onChangePage={handlePageChange}
                    striped
                    bordered
                    selectableRows
                    selectableRowsSingle
                    selectableRowsHighlight
                    selectableRowSelected={defaultSelectedRows}
                    highlightOnHover
                    size="sm"
                    subHeader
                    subHeaderComponent={
                        <Row>
                            <Col>
                                <input
                                    type="text"
                                    className="form-control form-control-sm mt-1"
                                    placeholder="Search..."
                                    onChange={(e) => fillGlTransView(e.target.value)}
                                />
                            </Col>
                        </Row>
                    }
                    customStyles={estilos}
                ></DataTable>
            </div>

            {/* --------------View Trans modal------------------- */}
            <Modal
                size="xl"
                show={isOpen1}
                onHide={() => {
                    setIsOpen1(false);
                    setTransViewIdData([]);
                }}
                backdrop="static"
            >
                <Modal.Header closeButton>
                    <Modal.Title as="h6">View Trans</Modal.Title>
                </Modal.Header>
                <Modal.Body className="pagelblue">
                    <Row>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Tran Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="tran_CODE"
                                    name="tran_CODE"
                                    placeholder="Tran Code"
                                    value={transViewIdData.tran_CODE}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Tran Description
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="tran_DESCRIPTION"
                                    name="tran_DESCRIPTION"
                                    placeholder="Tran Descritption"
                                    value={transViewIdData.tran_DESCRIPTION}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Doc Number
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="doc_NUMBER"
                                    name="doc_NUMBER"
                                    placeholder="document Number"
                                    value={transViewIdData.doc_NUMBER}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Doc Reference
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="doc_REFERENCE"
                                    name="doc_REFERENCE"
                                    placeholder="document Reference"
                                    value={transViewIdData.doc_REFERENCE}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Year
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="doc_YEAR"
                                    name="doc_YEAR"
                                    placeholder="document Year"
                                    value={transViewIdData.doc_YEAR}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Doc Month
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="doc_MONTH"
                                    name="doc_MONTH"
                                    placeholder="document Month"
                                    value={transViewIdData.doc_MONTH}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Doc Period
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="doc_PERIOD"
                                    name="doc_PERIOD"
                                    placeholder="document Period"
                                    value={transViewIdData.doc_PERIOD}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Account
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="account_CODE"
                                    name="account_CODE"
                                    placeholder="Account Code"
                                    value={transViewIdData.account_CODE}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Account Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="account_NAME"
                                    name="account_NAME"
                                    placeholder="Account Name"
                                    value={transViewIdData.account_NAME}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Sub Account Code
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="subaccount_CODE"
                                    name="subaccount_CODE"
                                    placeholder="Account Code"
                                    value={transViewIdData.subaccount_CODE}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            <div className="form-group fill pb-2">
                                <label className="lb-md-blue">
                                    <small className="text-danger">* </small>Sub Account Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control form-ins-input-s readonly"
                                    id="subaccount_NAME"
                                    name="subaccount_NAME"
                                    placeholder="subaccount name"
                                    value={transViewIdData.subaccount_NAME}
                                    readOny
                                />
                            </div>
                        </Col>
                        <Col sm={3}>
                            {transViewIdData.debit_AMOUNT ? (
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Debit Amount
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s readonly"
                                        id="debit_AMOUNT"
                                        name="debit_AMOUNT"
                                        placeholder="Debit Amount"
                                        value={transViewIdData.debit_AMOUNT}
                                        readOnly
                                    />
                                </div>
                            ) : transViewIdData.credit_AMOUNT ? (
                                <div className="form-group fill pb-2">
                                    <label className="lb-md-blue">
                                        <small className="text-danger">* </small>Credit Amount
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control form-ins-input-s readonly"
                                        id="credit_AMOUNT"
                                        name="credit_AMOUNT"
                                        placeholder="Credit Amount"
                                        value={transViewIdData.credit_AMOUNT}
                                        readOnly
                                    />
                                </div>
                            ) : null}
                        </Col>

                    </Row>

                </Modal.Body>
                <Modal.Footer>

                </Modal.Footer>
            </Modal>



        </React.Fragment>
    );
};

export default GlTransView;
