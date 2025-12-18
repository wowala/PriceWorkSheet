import React, {useState} from 'react';
import { Row, Col, Modal, Button } from 'react-bootstrap';

export default function SaleModal({shopNo, shopName, show}) {
    const [isOpen, setIsOpen] = useState(show);
    const handleHide = () =>{
        setIsOpen(false);
    }
  return (
    <Modal
        size="md"
        show={isOpen}
        onHide={handleHide}
        backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title as="h6">New Cash Sale</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col sm={6}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="shopNo">
                  Shop No
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="shopNo"
                  name="shopNo"
                  value={shopNo}
                  placeholder="Shop No"
                />
              </div>
            </Col>
            <Col sm={6}>
              <div className="form-group fill pb-2">
                <label className="lb-md" htmlFor="shopName">
                  Shop Name
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id="shopName"
                  name="shopName"
                  value={shopName}
                  placeholder="Shop name"
                 
                />
              </div>
            </Col>
           
          </Row>
          
        </Modal.Body>
        <Modal.Footer>
          <Button
            style={{
              border: '2px solid #4099ff',
              float: 'right',
              padding: '0.375rem 0.95rem',
              fontWeight: 400,
              textAlign: 'center',
              fontSize: '0.875rem',
              borderRadius: '5px',
              background: 'transparent'
            }}
            className=""
            type="submit">
            Submit
          </Button>
        </Modal.Footer>
      </Modal>
  )
}
