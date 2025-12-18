import React from 'react';
import { Card } from 'react-bootstrap';

const OrderCard = ({ params }) => {
  let cardClass = ['order-card'];
  if (params.class) {
    cardClass = [...cardClass, params.class];
  }

  let iconClass = ['float-left'];
  if (params.icon) {
    iconClass = [...iconClass, params.icon];
  }

  return (
    <>
    <Card className={cardClass.join(' ')}>
      <Card.Body className='text-center'>

        <h2 className="text-right text-white">
          <i className={iconClass.join(' ')} />
          <span>{params.primaryText}</span>
        </h2>
        <p className="m-b-0">
          {params.secondaryText}
          <span className="float-right">{params.extraText}</span>
        </p>
      </Card.Body>
    </Card>
    
      {/* <Row>
        <Col sm={3}>
          <Card className='bg-success bg'>
          <Card.Body>
            <div className="media align-items-stretch bg-success bg">
                          
                      <div className="p-1 bg-gradient-x-primary white media-body">
                       <h5><i className="feather icon-file  fa fa-file-text-o text-bold-200  font-large-2 white"></i> Test Card</h5>
                          <p className="text-bold-400 mb-0 text-center"><i className="ft-plus"></i>60</p>
                      </div>
                  </div>
          </Card.Body>
        </Card>
        </Col>
         </Row> */}
    </>
  );
};

export default OrderCard;
