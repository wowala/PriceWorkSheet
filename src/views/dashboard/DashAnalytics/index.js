import React from 'react';
import { Row, Col } from 'react-bootstrap';
import logoDark from '../../../assets/images/kct-logo.png';
import logoDark1 from '../../../assets/images/testlogo.png';
import '../../custom.css';

const DashAnalytics = () => {
  //const companyname = JSON.parse(localStorage.getItem('companyName'));
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));

  return (
    <React.Fragment>
      <Row>
        {/* order cards */}

        <Col md={6} xl={12} className="text-center mt-3 watermark">
          {cmpId === 1 ? (
            <img src={logoDark} alt="" width={800} className="img-fluid mb-4" />
          ) : cmpId === 268 || cmpId === 266 ? (
            <img src={logoDark1} alt="" width={800} className="img-fluid mb-4" />
          ) : (
            ''
          )}
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default DashAnalytics;
