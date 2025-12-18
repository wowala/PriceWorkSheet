/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import useAuth from "../../../hooks/useAuth";

const Logout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    sweetAlertHandler2();
  }, []);

  const handleLogout = () => {
    try {
      logout();
    } catch (err) {
      console.error(err);
    }
  };

  const sweetAlertHandler2 = () => {
    Swal.fire({
      text: "This action will log you out, Ok to proceed",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "OK",
    }).then((result) => {
      if (result.isConfirmed) {
        handleLogout();
      } else navigate("/app/dashboard/analytics");
    });
  };
  return (
    <React.Fragment>
      <div className="auth-wrapper">
        <div className="auth-content text-center"></div>
      </div>

      {/* <Modal
        size="sm"
        show={isOpen}
        onHide={() => {
          setIsOpen(false);
        }}
        backdrop="static"
      >
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body>


          <Link to="#" className="dropdown-item" onClick={sweetAlertHandler2}>
            <i className="feather icon-log-out" /> Logout
          </Link>
        </Modal.Body>
      </Modal> */}
    </React.Fragment>
  );
};

export default Logout;
