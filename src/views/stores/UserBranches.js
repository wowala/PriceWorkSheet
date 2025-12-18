import React, { useState, useEffect } from "react";
import UserStates from './UserStates';
import cmastService from "../../services/cmast-service";
import { Row, Card, Col, Button, Modal } from "react-bootstrap";
import DataTable from 'react-data-table-component';
import useAuth from '../../hooks/useAuth';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const UserBranches = (props) => {

    //const [assignedBranches, setAssignedBranches] = useState(UserStates.UserBranchInitialState)
    const [assignedBranches, setAssignedBranches] = useState([])
    const [filteredAssignedBranches, setFilteredAssignedBranches] = useState([]);
    const [searchAssignedBranches, setSearchAssignedBranches] = useState('');
    const [allCompanyBranches, setAllCompanyBranches] = useState([]);
    const [filteredAllCompanyBranches, setFilteredAllCompanyBranches] = useState([]);
    const [searchAllCompanyBranches, setSearchAllCompanyBranches] = useState('');
    const [unassignedBranchesModal, setUnassignedBranchesModal] = useState(false);
    const [isSelectBranch, setIsSelectBranch] = useState(true);
    const [selectedBranches, setSelectedBranches] = useState([]);
    const { user } = useAuth();


    const failureHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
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
            confirmButtonColor: '#917917',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ok!'
        });
    };

    const getUserBranches = () => {
        cmastService.getUserBranches(props.data.selectedComp, props.data.selectedUserId)
            .then((re) => {
                setAssignedBranches(re.data);
                setFilteredAssignedBranches(re.data);
            }).catch((e) => {
               console.log(e)
            });
    };

    const getCompanyBranches = () => {
        cmastService.getCompanyBranches(props.data.selectedComp)
            .then((re) => {
                setAllCompanyBranches(re.data);
                setFilteredAllCompanyBranches(re.data);
            }).catch((e) => {

            });
    }

    useEffect(() => {
        getUserBranches();
        getCompanyBranches();
    }, []);

    useEffect(() => {
        const result = assignedBranches.filter((item) => {
            if (!searchAssignedBranches.includes('\\')) {
                return (
                    (item?.branchCode.toString().toLowerCase().match(searchAssignedBranches.toLowerCase()))

                );

            } else return ''
        });
        setFilteredAssignedBranches(result);
    }, [searchAssignedBranches, assignedBranches]);

    useEffect(() => {
        const result = allCompanyBranches.filter((item) => {
            if (!searchAllCompanyBranches.includes('\\')) {
                return (
                    (item?.branchCode.toString().toLowerCase().match(searchAssignedBranches.toLowerCase())) ||
                    (item?.branchName.toString().toLowerCase().match(searchAssignedBranches.toLowerCase()))
                )
            } else return ''
        });
        setFilteredAllCompanyBranches(result);
    }, [searchAllCompanyBranches, allCompanyBranches]);

    const getBranchName = (code) => {
        let arr = allCompanyBranches.filter((item) => item.branchCode === code);
        return arr[0]?.branchName;
    };

    const getBranchModal = () => {
        const unattachedBranches = allCompanyBranches.filter(item1 => !assignedBranches.some(item2 => item1.branchCode === item2.branchCode));
        setFilteredAllCompanyBranches(unattachedBranches);
        setUnassignedBranchesModal(true);
    };

    const selectBranch = (row) => {
        if (row.selectedRows.length < 1) {
            setIsSelectBranch(true);
        } else {
            setSelectedBranches(row.selectedRows);
            setIsSelectBranch(false);
        }
    };

    const postBranches = (e) => {
        e.preventDefault();
        let v_count = 0;
        let timeStamp = Date.parse("31 Dec 2099");
        selectedBranches.map((item, index) => {

            var data = {
                cmpId: props.data.selectedComp,
                usrId: props.data.selectedUserId,
                branchCode: item.branchCode,
                effectiveFrom: new Date(),
                effectiveTo: new Date(timeStamp),
                createdBy: user?.username,
                modifiedBy: user?.username,
            }
            console.log(data);
            cmastService.postUserBranches(data)
                .then((re) => {
                    setFilteredAllCompanyBranches(filteredAllCompanyBranches.filter(branch => branch.branchCode !== item.branchCode));
                    v_count = v_count + 1;

                    if (v_count === selectedBranches.length) {
                        successHandler({ title: 'Successful', type: 'success', text: 'All ' + v_count + ' branch(es) added successfully' });
                        getUserBranches();
                    }
                }).catch((e) => {
                    console.log(e);
                });

        })
    };

    const removeBranch = (row) => {
        console.log(row);
        Swal.fire({
            title: "Delete Branch from User",
            text: "Are you sure you wat to delete this branch from the user",
            type: "warning",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#917917",
            confirmButtonText: "Yes, Proceed!",
            cancelButtonText: "No, Stop!",
            closeOnConfirm: false,
            closeOnCancel: false

        }).then((result) => {
            if (result.isConfirmed) {
                cmastService.deleteUserBranches(row.ubrId)
                    .then((re) => {
                        successHandler({title:'Deleted', type:'danger', text:'The branch has successfully been deleted from the user'});
                        getUserBranches();
                    }).catch((e) => {
                        failureHandler({title:'Error', type:'danger', text:e});
                    });
            }
        });
    }

    const assignedBranchesColumns = [
        {
            name: 'Branch Code',
            selector: (row) => row.branchCode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Branch Name',
            selector: (row) => getBranchName(row.branchCode),
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Action',
            selector: (row) => (
                <div>
                    <Button
                        variant={'outline-danger'}
                        className="text-capitalize text-small mx-1"
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => removeBranch(row)}
                    >
                        Remove Branch
                    </Button>

                </div>
            )
        }
    ];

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

    const allCompanyBranchesColumns = [
        {
            name: 'Branch Code',
            selector: (row) => row.branchCode,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Branch Name',
            selector: (row) => row.branchName,
            sortable: true,
            width: '8rem',
            style: { justifyContent: 'left' }
        },
        {
            name: 'Status',
            selector: (row) => row.frozen === 'Y' ? 'FROZEN' : 'ACTIVE',
            sortable: true,
            width: '6rem',
            style: { justifyContent: 'left' }
        },

    ];

    return (
        <React.Fragment>
            <Row>

                <Col md={6} className="mt-md-4">
                    <DataTable
                        columns={assignedBranchesColumns}
                        data={filteredAssignedBranches}
                        dense
                        fixedHeader
                        pagination
                        striped
                        highlightOnHover
                        bordered
                        size="sm"

                        paginationPerPage={5}
                        paginationRowsPerPageOptions={[5, 10, 15]}
                        subHeader
                        subHeaderComponent={
                            <input
                                type="text"
                                className="form-control w-25"
                                placeholder="Search By Code..."
                                autoFocus
                                value={searchAssignedBranches}
                                onChange={(e) => setSearchAssignedBranches(e.target.value)}
                            />
                        }
                        customStyles={estilos}
                    ></DataTable>
                </Col>
                <Col sm={2}>
                    <Button

                        className="btn btn-sm btn-primary mt-4"
                        style={{ fontSize: '15px' }}
                        onClick={() => { getBranchModal(); }}
                    >
                        Attach Branches
                    </Button>
                </Col>
            </Row>

            {unassignedBranchesModal === true ? (
                <Modal
                    size="md"
                    show={unassignedBranchesModal}
                    onHide={() => {
                        setUnassignedBranchesModal(false);
                        // setCustomer(initialState);
                    }}
                    backdrop="static"
                >
                    <Modal.Header closeButton>
                        <Modal.Title as="h6">Unassigned Branches</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Row>

                            <Col md={12} className="mt-md-4">
                                <DataTable
                                    columns={allCompanyBranchesColumns}
                                    data={filteredAllCompanyBranches}
                                    dense
                                    fixedHeader
                                    pagination
                                    striped
                                    highlightOnHover
                                    bordered
                                    size="sm"
                                    paginationPerPage={5}
                                    paginationRowsPerPageOptions={[5, 10, 15]}
                                    selectableRows
                                    onSelectedRowsChange={selectBranch}
                                    subHeader
                                    subHeaderComponent={
                                        <div className="row w-100">
                                            <div className="col-md-12">
                                                <Row>
                                                    <Col md={6}>
                                                        <label className="lb-md" htmlFor="search" style={{ color: "white" }}>
                                                            .
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-ins-input-s"
                                                            placeholder="Search..."
                                                            autoFocus
                                                            value={searchAllCompanyBranches}
                                                            onChange={(e) => setSearchAllCompanyBranches(e.target.value)}
                                                        />
                                                    </Col>
                                                    <Col md={6} hidden={isSelectBranch}>
                                                        <div className="form-group fill pb-2">
                                                            <label className="lb-md" htmlFor="generateButton"></label>
                                                            <input
                                                                style={{ backgroundColor: '#454bad', color: 'white', fontSize: '14px' }}
                                                                type="button"
                                                                className="form form-control form-control-sm btn-sm btn-round"
                                                                id="genQuote"
                                                                name="genQuote"
                                                                value="Add Branch(es)"
                                                                onClick={(e) => postBranches(e)}
                                                            />
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </div>
                                    }
                                    customStyles={estilos}
                                ></DataTable>
                            </Col>
                        </Row>
                    </Modal.Body>
                </Modal>
            ) : ''
            }
        </React.Fragment>

    );

};

export default UserBranches;