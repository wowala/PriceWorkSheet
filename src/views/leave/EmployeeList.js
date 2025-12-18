import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployees } from '../../data/customer/CustomerSlice';
import { Card, Table } from 'react-bootstrap';
import { useNavigate } from "react-router-dom";


const EmployeeList = () => {
  const user = useSelector((state) => state.customer);
  const dispatch = useDispatch();
  let navigate = useNavigate(); 

  const routeChange = (empId) =>{ 
    let path = `/leave/leave-details/${empId}`; 
    navigate(path);
  }

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  console.log(user?.users);
  return (
    <div>
      <Card>
        <Card.Header>
          <Card.Title as="h5">HR Employees</Card.Title>
          <span className="d-block m-t-5">
            click on <code>employee</code> for <code>Leave</code> details
          </span>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Employee Number</th>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Branch/Location</th>
                <th>Acton</th>
              </tr>
            </thead>
            <tbody>
            {user?.loading && <div>Loading...</div>}
            {!user?.loading && user?.error ? <div>Error: {user?.error}</div> : null}
            {!user?.loading && user?.users.length ? (
                user?.users.map((i) => (
              <tr>
                <th scope="row">{i.employeeCode}</th>
                <td>{i.firstName}</td>
                <td>{i.departmentCode}</td>
                <td>{i.branchCode}</td>
                <td><button type="button" class="btn btn-sm btn-success" onClick={() => routeChange(i.empId)}>Leave details</button></td>
              </tr>
              ))
               ) : null}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
};

export default EmployeeList;
