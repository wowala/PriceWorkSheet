/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';

import useAuth from '../../hooks/useAuth';

import 'react-datepicker/dist/react-datepicker.css';
import '../custom.scss';
import userService from '../../services/user-service';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import moment from 'moment';
import DatePicker from 'react-datepicker';

const UpdatePriceCatalogue = () => {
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
  const { user, logout } = useAuth();
  const [startDate, setStartDate] = useState(new Date());
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [minDate, setMinDate] = useState(new Date());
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

  let maximumDate = new Date();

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

  const getActiveEndDate = () => {
    userService
      .getActiveEndDate(cmpId)
      .then((response) => {
        setStartDate(new Date(response.data));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchUpdatePriceCatalogue = () => {
    if (currUser && currUser?.id) {
      let year = Number(moment(startDate).format('YYYY'));
      let month = Number(moment(startDate).format('M'));
      let d = moment(startDate).format('DD-MMM-YYYY');
      var data = { periodYear: year, periodMonth: month, pDate: d, cmpId: cmpId, username: user?.username };
      userService
        .updatePriceCatalogue(data)
        .then((res) => {
          successHandler({ title: 'Price Updated!!', type: 'success', text: 'Price Updated successfully' });
        })
        .catch((e) => {
          sweetAlertHandler({ title: 'Price Update Error!!', type: 'danger', text: 'Failed to update price', e });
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
    fetchMinDate();
    getActiveEndDate();
  }, []);


  return (
    currUser && currUser?.id ? (
      <React.Fragment>
        <Card className="user-profile-list">
          <Card.Body className="p-0">
            <Row>
              <Col sm={2}></Col>
              <Col sm={6}>
                <div className="fieldset">
                  <div className="legend text-dark" style={{ fontSize: '13px' }}>
                    Update Price List Catalogue
                  </div>
                  <Row>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <Row>
                          <Col sm={12}>
                            <label className="lb-md" htmlFor="quoteDate">
                              Period Date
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
                              minDate={minDate}
                              maxDate={maximumDate}
                              selected={startDate}
                              onChange={(date, e) => {
                                setStartDate(date);
                              }}
                            />
                          </Col>
                        </Row>
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="generateButton"></label>
                        <input
                          style={{ backgroundColor: '#48b559', color: 'white', fontSize: '14px' }}
                          type="button"
                          className="form form-control form-control-sm btn-sm btn-round"
                          id="genQuote"
                          name="genQuote"
                          value="UPDATE PRICE"
                          onClick={fetchUpdatePriceCatalogue}
                        />
                      </div>
                    </Col>
                  </Row>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </React.Fragment>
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
    )
  );
};

export default UpdatePriceCatalogue;
