import React, { useState, useEffect } from 'react';
import DatePicker from "react-datepicker";
import { Row, Col, Card, Button, Modal } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import { NavLink } from 'react-router-dom';
import moment from 'moment';
import useAuth from '../../hooks/useAuth';
import './custom.scss';
import "react-datepicker/dist/react-datepicker.css";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import UserService from '../../services/user-service';




const ManageDays = () => {

  const initialState = {
    dayId: 0,
    openDate: new Date(),
    status: '',
    createdBy: '',
    createdDate: new Date(),
    modifiedBy: '',
    modifiedDate: new Date()
  }

  const isDayopned = {
    state: ''
  }

  const { user, logout } = useAuth();

  const [startDate, setStartDate] = useState(new Date());
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [pastDays, setPastDays] = useState([initialState]);
  const [openDay, setOpenDay] = useState([initialState]);
  const [viewModal, setViewModal] = useState(false);
  const [closeModal, setCloseModal] = useState(false);
  const [dayStatus, setDayStatus] = useState([isDayopned]);
  const [currUser, setCurrUser] = useState([]);

  const handleLogout =  () => {
    try {
      //handleClose();
       logout();
    } catch (err) {
      console.error(err);
    }
  };

    useEffect(() => {
      if (user) {
        UserService.getUserById(user?.id)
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
  maximumDate.setDate(maximumDate.getDate() - 2)


  let minimumDate = new Date();
  minimumDate.setDate(minimumDate.getDate() - 7)


  const getPastDays = () => {
    const status = 'P';
    UserService.getPastDays(status)
      .then((response) => {
        setPastDays(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getStatus = () => {
    UserService.getDaysStatus()
      .then((response) => {
        setDayStatus(response.data);

      })
      .catch((e) => {
        console.log(e);
      });
  };

  const getCurrentDay = () => {
    setStartDate(maximumDate)
    const status = 'O';
    UserService.getPastDays(status)
      .then((response) => {
        setOpenDay(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const sweetAlertHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type
    });
  };


  const handleSubmit = (event) => {
    event.preventDefault();
    saveDay()
  };

  const handleUpdate = (event) => {
    event.preventDefault();
    updateDay()
  };

  const saveDay = (messages) => {
    var data = {
      openDate: new Date(startDate),
      status: 'O',
      createdBy: user?.username,
    };

    UserService.postDay(data)
      .then((response) => {
        setViewModal(false);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'success', text: 'Day successfully opened' });
        getPastDays();
        getCurrentDay();
        getStatus();

      })
      .catch((e) => {
        setViewModal(false);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'danger', text: 'An error occurred while attempting to open the day' });
        getPastDays();
        getCurrentDay();
        getStatus();
      });
  };

  const updateDay = (messages) => {
    var data = {
      dayId: openDay[0].dayId,
      openDate: openDay[0].openDate,
      status: 'P',
      createdBy: user?.username,
      modifiedBy: user?.username
    };

    UserService.putDay(openDay[0].dayId, data)
      .then((response) => {
        setCloseModal(false);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'success', text: 'Day successfully closed' });
        getPastDays();
        getCurrentDay();
        getStatus();

      })
      .catch((e) => {
        setViewModal(false);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'danger', text: 'An error occurred while attempting to open the day' });
        getPastDays();
        getCurrentDay();
        getStatus();
      });
  };

  useEffect(() => {
    getPastDays();
    getCurrentDay();
    getStatus();

  }, []);

  const showModal = () => {

    let dey = dayStatus[0].state;
    if (dey === 'NONE') {

      setViewModal(true);

    }
    else {


      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'There is already an open day. Please close it first before you can open another day' })
    }
  }

  const showCloseModal = () => {

    let dey = dayStatus[0].state;
    if (dey !== 'NONE') {

      setCloseModal(true);

    }
    else {


      sweetAlertHandler({ title: 'Error!!', type: 'danger', text: 'There is no open day to close.' })
    }
  }


  const PQColumns = [
    {
      name: 'Date',
      selector: (row) => moment(row.openDate).format('DD/MM/YYYY'),
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Created By',
      selector: (row) => row.createdBy,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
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
  return (
    <React.Fragment>
      {currUser&&currUser?.id ? (
        <>
          <Row>
            <Card className="user-profile-list" style={{ marginBottom: "0px" }}>
              <Card.Body className="p-0">
                <Row>
                  <Col sm={2}>
                    <div>
                      <Button
                        variant={'outline-primary'}
                        className="text-capitalize text-small mx-1"
                        size="sm"
                        style={{ fontSize: '10px' }}
                        onClick={() => { showModal() }}
                      >
                        Click to Open A day
                      </Button>

                    </div>
                  </Col>
                </Row>
                <Row className='mt-3'>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="shopName">
                        Open Day
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        id="openDays"
                        name="openDays"
                        value={dayStatus[0].state}
                        placeholder=""
                        readOnly="true"
                      />
                    </div>
                  </Col>
                  <Col sm={2} className='mt-4'>
                    <div className="form-group fill pb-2">

                      <Button
                        variant={'outline-primary'}
                        className="text-capitalize text-small mx-1"
                        size="sm"
                        style={{ fontSize: '10px' }}

                        onClick={() => { showCloseModal() }}
                      >
                        Click to Close
                      </Button>
                    </div>

                  </Col>
                </Row>
                <Row>
                  <Col sm={6}>
                    <DataTable
                      columns={PQColumns}
                      data={pastDays}
                      dense
                      fixedHeader
                      pagination
                      striped
                      highlightOnHover
                      bordered
                      size="sm"
                      subHeader

                      customStyles={estilos}
                    ></DataTable>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Row>
          {viewModal === true ?
            <Modal
              size="md"
              show={viewModal}
              onHide={() => {
                setViewModal(false);
              }}
              backdrop="static">
              <Modal.Header closeButton>
                <Modal.Title as="h6">Select Day</Modal.Title>
              </Modal.Header>
              <Modal.Body>

                <Row>
                  <Col sm={2}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="collectDate">
                        Date:
                      </label>
                    </div>
                  </Col>
                  <Col sm={4}>
                    <div className="form-group fill pb-2">
                      <DatePicker
                        type="text"
                        className="form-control form-control-sm"
                        name="collectDate"
                        id="collectDate"
                        showIcon
                        dateFormat="dd/MM/yyyy"
                        minDate={minimumDate}
                        maxDate={maximumDate}
                        selected={startDate} onChange={(date, e) => { setStartDate(date); }} />
                    </div>
                  </Col>

                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className='btn btn-primary'
                  onClick={(event) => { handleSubmit(event); }}
                >
                  Click to Open
                </Button>
              </Modal.Footer>
            </Modal>
            : ''}

          {closeModal === true ?
            <Modal
              size="md"
              show={closeModal}
              onHide={() => {
                setCloseModal(false);
              }}
              backdrop="static">
              <Modal.Header closeButton>
                <Modal.Title as="h6">Close Day</Modal.Title>
              </Modal.Header>
              <Modal.Body>

                <Row>
                  <Col sm={6}>
                    <div className="form-group fill pb-2">
                      <label className="lb-md" htmlFor="collectDate">
                        Click to Close
                      </label>
                    </div>
                  </Col>


                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  className='btn btn-primary'
                  onClick={(event) => { handleUpdate(event); }}
                >
                  Close Day
                </Button>
              </Modal.Footer>
            </Modal>
            : ''}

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

export default ManageDays;
