import React, { useCallback, useState, useEffect } from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';
import DataTable from 'react-data-table-component';
import Select from 'react-select';
import moment from 'moment';
import Swal from 'sweetalert2';
import { estilos1 } from '../../components/Widgets/estilos1';
import UserService from '../../services/user-service';
import ShopService from '../../services/shop-service';
import useAuth from '../../hooks/useAuth';
import '../../views/custom.scss';

const EditItemSerial = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [compStocks, setCompStocks] = useState([]);
  const [fillCompanyStocks, setFillCompanyStocks] = useState([]);
  const [compStocks2, setCompStocks2] = useState([]);
  const [fillCompanyStocks2, setFillCompanyStocks2] = useState([]);
  const [searchStocks, setSearchStocks] = useState('');
  const [searchStocks2, setSearchStocks2] = useState('');
  const [newValue, setNewalue] = useState('');
  const [branches, setBranchInfo] = useState([]);
  const [branchName, setBranchName] = useState('');

  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const getCompanyStocks = (branch) => {
    setLoading(true);
    var data = { cmpId: cmpId, branchCode: branch };
    UserService.saleItems(data)
      .then((response) => {
        setCompStocks(response.data);
        setFillCompanyStocks(response.data);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const getCompanyStockItems = ({ selectedRows }) => {
    setLoading2(true);
    var data = { cmpId: cmpId, branchCode: selectedRows[0]?.branchcode, stockCode: selectedRows[0]?.stockcode };
    UserService.saleItems3(data)
      .then((response) => {
        setCompStocks2(response.data);
        setFillCompanyStocks2(response.data);
        setLoading2(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading2(false);
      });
  };

  const getUserShops = (id, id2) => {
    ShopService.getReqShops(id, id2)
      .then((response) => {
        setBranchInfo(response.data);
        getCompanyStocks(response.data[0]?.branch_CODE);
        setBranchName(response.data[0]?.branch_NAME);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  console.log(compStocks2);

  useEffect(() => {
    getUserShops(user?.id, cmpId);
  }, [cmpId, user?.id]);

  useEffect(() => {
    const result = compStocks.filter((item) => {
      if (!searchStocks.includes('\\')) {
        return (
          (item.stockcode && item.stockcode.toString().toLowerCase().match(searchStocks.toLowerCase())) ||
          (item.stockname && item.stockname.toString().toLowerCase().match(searchStocks.toLowerCase()))
        );
      } else return '';
    });
    setFillCompanyStocks(result);
  }, [searchStocks, compStocks]);

  useEffect(() => {
    const result = compStocks2.filter((item) => {
      if (!searchStocks2.includes('\\')) {
        return (
          (item.stockcode && item.stockcode.toString().toLowerCase().match(searchStocks2.toLowerCase())) ||
          (item.stockname && item.stockname.toString().toLowerCase().match(searchStocks2.toLowerCase())) ||
          (item.itemsystemserialno && item.itemsystemserialno.toString().toLowerCase().match(searchStocks2.toLowerCase())) ||
          (item.itemserialnumber && item.itemserialnumber.toString().toLowerCase().match(searchStocks2.toLowerCase()))
        );
      } else return '';
    });
    setFillCompanyStocks2(result);
  }, [searchStocks2, compStocks2]);

  console.log(compStocks2);

  const updateStockTranDetail = (row) => {
    setLoading2(true);
    var data = {
      cmpId: cmpId,
      itemsystemserialno: row.itemsystemserialno,
      itemserialnumber: newValue,
      username: user?.username,
      modifiedDate: moment().format('YYYY-MM-DD HH:mm')
    };
    var data2 = { cmpId: cmpId, branchCode: row.branchcode, stockCode: row.stockcode  }
    UserService.updateTranDetails(data)
      .then((response) => {
        console.log(response.data);
        UserService.saleItems3(data2)
        .then((response) => {
          setCompStocks2(response.data);
          setFillCompanyStocks2(response.data);
          setLoading2(false);
        })
        .catch((e) => {
          customAlert(e,'warning')
          setLoading2(false);
        });
        customAlert('Item Serial Number Updated Successfully', 'success');
        setLoading2(false);
      })
      .catch((e) => {
        console.log(e);
        customAlert('Could not update Item Serial Number', 'warning');
        setLoading2(false);
      });
  };

  const customAlert = (v, w) => {
    Swal.fire({
      text: v,
      icon: w
    });
  };

  const stockColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockname,
      sortable: true,
      width: '24rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    },
    {
      name: 'Total Items',
      selector: (row) => row.totalitems,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left', marginLeft: '5px' }
    }
  ];
  const stockItemColumns = [
    {
      name: 'Stock Code',
      selector: (row) => row.stockcode,
      sortable: true,
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Stock Name',
      selector: (row) => row.stockname,
      sortable: true,
      width: '24rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Item System Serial Number',
      selector: (row) => row.itemsystemserialno,
      sortable: true,
      width: '13rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Item Serial Number',
      selector: (row, index) => (
        <div>
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ border: '1px', borderColor: '#436396' }}
            name="itemserialnumber"
            Value={row.itemserialnumber}
            onChange={(e) => {
              setNewalue(e.target.value);
            }}
            placeholder="Enter Local Amount"
          />
        </div>
      ),
      sortable: true,
      width: '15rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'Units',
      selector: (row) => row.units,
      sortable: true,
      width: '5rem',
      style: { justifyContent: 'left' }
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
              sweetAlertHandler(row, 'Click Ok to update the serial number', 'UPDSR');
            }}
          >
            Update Item Serial Number
          </Button>
        </div>
      ),
      style: { justifyContent: 'left' }
    }
  ];
  const targetHeight = 28;
  const styles = {
    control: (base) => ({
      ...base,
      minHeight: 'initial'
    }),
    valueContainer: (base) => ({
      ...base,
      height: `${targetHeight - 1 - 1}px`,
      padding: '0 8px'
    }),
    clearIndicator: (base) => ({
      ...base,
      padding: `${(targetHeight - 20 - 1 - 1) / 2}px`
    }),
    dropdownIndicator: (base) => ({
      ...base,
      padding: `${(targetHeight - 20 - 1 - 1) / 2}px`
    })
  };

  const sweetAlertHandler = (row, T, func) => {
    setLoading(false);
    Swal.fire({
      // title: "Are you sure?",
      text: T,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'OK'
    }).then((result) => {
      if (result.isConfirmed) {
        if (func === 'UPDSR') {
          updateStockTranDetail(row);
        } else if (func === 'APPROVED') {
          return;
        } else return;
      }
    });
  };

  return (
    <>
      <Card className="user-profile user-card mb-2">
        <Card.Body>
          <div className="fieldset-frame-g2">
            <div className="legend text-secondary" style={{ fontSize: '10px' }}>
              {`${branchName} STOCKS`}
            </div>
            <div>
              <DataTable
                columns={stockColumns}
                data={fillCompanyStocks}
                progressPending={loading}
                dense
                fixedHeader
                pagination
                striped
                bordered
                highlightOnHover
                size="sm"
                paginationPerPage={5}
                paginationRowsPerPageOptions={[5, 10, 15]}
                selectableRows
                selectableRowsSingle
                selectableRowsHighlight
                onSelectedRowsChange={getCompanyStockItems}
                selectableRowSelected={defaultSelectedRows}
                selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                customStyles={estilos1}
                subHeader
                subHeaderComponent={
                  <Row>
                    <Col>
                      <div style={{ minHeight: 2, display: 'flex', justifyContent: 'left', alignItems: 'left' }}>
                        <Select
                          styles={styles}
                          className="react-select-container form-ins-input-s2 headerwrap"
                          classNamePrefix="react-select"
                          name="gth_ID"
                          id="gth_ID"
                          options={[
                            { value: '', label: 'Type to Search' },
                            ...branches.map((option) => ({
                              value: option,
                              label: `${option.branch_CODE} - ${option.branch_NAME}`
                            }))
                          ]}
                          onChange={(e) => {
                            try {
                              const selectedOption = e.value;
                              setBranchName(selectedOption.branch_NAME);

                              getCompanyStocks(selectedOption.branch_CODE);
                            } catch (error) {
                              console.error('Error parsing selected option:', error);
                            }
                          }}
                          placeholder="Select a branch"
                        />
                      </div>
                    </Col>
                    <Col>
                      <input
                        type="text"
                        className={`form-control form-control-sm mx-6`}
                        style={{ height: '5px', width: '100%' }}
                        placeholder="Search..."
                        autoFocus
                        onChange={(e) => setSearchStocks(e.target.value)}
                      />
                    </Col>
                  </Row>
                }
              ></DataTable>
            </div>
          </div>
        </Card.Body>
      </Card>
      <Row>
        <div className="tab-content">
          <div id="details">
            <div className="fieldset">
              <div className="legend text-secondary pagelblue" style={{ fontSize: '10px' }}>
                Stock Items
              </div>

              <DataTable
                columns={stockItemColumns}
                data={fillCompanyStocks2}
                progressPending={loading2}
                dense
                fixedHeader
                pagination
                striped
                bordered
                highlightOnHover
                size="sm"
                paginationPerPage={5}
                paginationRowsPerPageOptions={[5, 10, 15]}
                //selectableRows
                //selectableRowsSingle
                //selectableRowsHighlight
                //onSelectedRowsChange={handleSelectedRowsChange}
                //selectableRowsComponentProps={{ 'aria-label': 'Select row' }}
                // selectedRows={selectedRows}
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
                        onChange={(e) => setSearchStocks2(e.target.value)}
                      />
                    </Col>
                  </Row>
                }
                customStyles={estilos1}
              ></DataTable>
            </div>
          </div>
        </div>
      </Row>
    </>
  );
};

export default EditItemSerial;
