import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
//import logoDark from '../../assets/images/testlogo.png';
import { Row, Col, Card, Table, Button, Modal } from 'react-bootstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import '../custom.scss';
import image from '../../assets/images/user/user-3.png';
import useAuth from '../../hooks/useAuth';
import UserService from '../../services/user-service';
import DataTable from 'react-data-table-component';
import branchInitialState from './BranchState';
import moment from 'moment';
import authLogoDark from '../../assets/images/auth/auth-logo.png';
import CmastService from '../../services/cmast-service';
import { fetchSystems } from '../../data/customer/SystemSlice';
import { BackspaceReverseFill } from 'react-bootstrap-icons';
import UserDetails from "./UserDetails";
import Session from "../../components/Widgets/Session";




const CompanyDash = () => {


  const [activeProfileTab, setActiveProfileTab] = useState('home');
  const profileTabClass = 'nav-link text-reset';
  const profileTabActiveClass = 'nav-link text-reset active';
  const profilePanClass = 'tab-pane fade';
  const profilePanActiveClass = 'tab-pane fade show active';
  const dispatch = useDispatch();
  const [companyInfo, setCompanyInfo] = useState([]);
  const [companyBranches, setCompanyBranches] = useState([]);
  const cmpId = JSON.parse(localStorage.getItem('cmpId'));
  const [search, setSearch] = useState('');
  const [fillRecords, setFillRecoreds] = useState([]);
  const [branchModal, setBranchModal] = useState(false);
  const [branchDetails, setBranchDetails] = useState([]);
  const { user, logout } = useAuth();
  const [compSystems, SetCompSystems] = useState([]);
  const [openCS, setOpenCS] = useState(false);
  const navigate = useNavigate();
  const [compUSystems, SetCompUSystems] = useState([]);
  const [compUsersH, setCompUsersH] = useState([]);
  const [userData, setUserData] = useState({
    username: '',
    email: '',
    password: '',
    longName: ''
  });
  const [searchUserInfo, setUserInfo] = useState('');
  const [currUserDetails, setCurrUserDetails] = useState();
  const [usrSubSystems, SetUserSubscribedSystems] = useState([]);
  const [openUR, setOpenUR] = useState(false);
  const [unSubSystems, SetUnSubscribedSystems] = useState([]);
  const [openUS, setOpenUS] = useState(false);
  const [openU, setOpenU] = useState(false);
  const [compUsers, setCompUsers] = useState([]);
  const [openR, setOpenR] = useState(false);
  const [comp, setComp] = useState([]);
  const [openUSE, setOpenUSE] = useState(false);
  const [data, setData] = useState([]);
  const [currUsrId, setCurrUserId] = useState('');
  // const system = useSelector((state) => state.system);
  const [rightDetails, setRightDetails] = useState([]);
  const [isChecked, setIsChecked] = useState([false]);
  const [isAddingBranch, setIsAddingBranch] = useState(true);
  const [isFrozen, setIsFrozen] = useState(false);
  const [currUser, setCurrUser] = useState([]);
  const [usrData, setUsrData]=useState([]);
  const [selectedUsrId, setSelectedUsrId]=useState('');
  const [adminYn, setAdminYN] = useState('')



  const customAlertS = (v) => {
    Swal.fire({
      text: v,
      icon: 'success'
    });
    setTimeout(function () {
      navigate(0);
    }, 2000);
  };

  const customAlert = (v) => {
    Swal.fire({
      text: v,
      icon: 'warning'
    });
  };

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


  const handleInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setCompanyInfo({ ...companyInfo, [name]: value });
  };

  const fetchUserUnsubscribedSystems = () => {
    var data = {
      cmpId: cmpId,
      username: currUserDetails.user_NAME
    };
    CmastService.getUserUnsubscribedSystems(data)
      .then((response) => {
        SetUnSubscribedSystems(response.data);
        setOpenUS(true);
      })
      .catch((e) => {
        console.log(e);
      });
  };



  const handleBranchInputChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setBranchDetails({ ...branchDetails, [name]: value });
  };

  const getCompanyDetails = () => {
    UserService.getCompById(cmpId)
      .then((response) => {
        setCompanyInfo(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const openCreateUser = () => {
    setOpenU(true);
  };

  const getBranches = () => {
    UserService.getCompanyBranches(cmpId)
      .then((response) => {
        setCompanyBranches(response.data);
        setFillRecoreds(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const getData = (brnId) => {
    var obj = {};
    setBranchDetails(obj);
    UserService.getBranch(brnId)
      .then((response) => {
        setBranchDetails(response.data);
        setIsAddingBranch(false);
        setBranchModal(true);

      })
      .catch((e) => {
        console.log(e);
      });
  }
  const getBranchModal = () => {
    setIsAddingBranch(true);
    setBranchDetails(branchInitialState)
    setBranchModal(true);
  };
  const openRightsModal = (row) => {
    setRightDetails(row);
    setOpenR(true);
  };

  const fetchCompSystems = () => {
    CmastService.getCompSystems(cmpId)
      .then((response) => {
        SetCompSystems(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const openCompanySystems = () => {
    setOpenCS(true);
  };

  const fetchCompUSystems = () => {
    CmastService.getCompUSystems(cmpId)
      .then((response) => {
        SetCompUSystems(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    getCompanyDetails();
    fetchCompSystems();
    fetchCompUSystems();
    getBranches();
    getCompUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const result = compUsers.filter((item) => {
      if (!searchUserInfo.includes('\\')) {
        return (
          (item.user_NAME && item.user_NAME.toString().toLowerCase().match(searchUserInfo.toLowerCase())) ||
          (item.usr_ID && item.usr_ID.toString().toLowerCase().match(searchUserInfo.toLowerCase()))
        );
      } else return '';
    });
    setCompUsersH(result);
  }, [compUsers, searchUserInfo]);

  const getCompUsers = () => {
    CmastService.getUserBycmp(cmpId)
      .then((response) => {
        setCompUsers(response.data);
        setCompUsersH(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    setIsChecked(false);
    const rest = companyInfo.defaultYn;
    if (rest === 'Y') {
      setIsChecked(true);
    }

  }, [companyInfo])
  const saveCompanySystems = (row) => {
    var details = {
      cmpId: cmpId,
      sstId: row.sst_ID,
      createdBy: user?.username,
      createdDate: moment(new Date()).format('YYYY-MM-DD')
    };

    CmastService.updateCompSystems(details)
      .then((response) => {
        setOpenCS(false);
        customAlertS('System attached successfully');
      })
      .catch((e) => {
        console.log(e);
        setOpenCS(false);
        customAlert('System could not be attached');
      });
  };

  useEffect(() => {
    const result = companyBranches.filter((item) => {
      if (!search.includes('\\')) {
        return (
          item?.branchCode?.toLowerCase().match(search.toLowerCase()) ||
          item?.branchName?.toLowerCase().match(search.toLowerCase())
        );
      } else return '';
    });
    setFillRecoreds(result);
  }, [search, companyBranches]);

  useEffect(() => {
    const result = compUsers.filter((item) => {
      if (!searchUserInfo.includes('\\')) {
        return (
          (item?.user_NAME && item?.user_NAME.toLowerCase().match(searchUserInfo.toLowerCase())) ||
          (item?.usr_ID.toString().toLowerCase().match(searchUserInfo.toLowerCase()))
        );
      } else return '';
    });
    setCompUsersH(result);
  }, [compUsers, searchUserInfo]);

  const createUserRight = () => {
    var data = {
      sstId: Number(102),
      username: currUserDetails && currUserDetails.user_NAME
    };

    CmastService.userRightPost(data)
      .then((response) => {
        setOpenUR(false);
        customAlertS('User added successfully');
      })
      .catch((e) => {
        console.log(e);
        setOpenUR(false);
        customAlert('User could not be added');
      });
  };

  const handleCheckChange1 = (e) => {
    const { name, checked } = e.target;
    setRightDetails({ ...rightDetails, [name]: checked });
  };

  const fetchUserRights = () => {
    var data = { sstId: 102, username: currUserDetails?.user_NAME, cmpId: cmpId  };
    UserService.getUserRights(data)
      .then((response) => {
        if (response.data === null) {
          setOpenR(false);
          customAlert('Selected user has not been given rights, Please click on the button "Add user rights" to add user then manage');
        } else updateUserRight();
        console.warn(response.data);
      })
      .catch((e) => {
        customAlert('Cuold not query user rights');
        console.log(e);
      });
  };

  const updateUserRight = () => {
    var data = {
      approve: rightDetails.approve_PARAM_CHANGE_YN === true ? 'Y' : rightDetails.approve_PARAM_CHANGE_YN === 'Y' ? 'Y' : '',
      initiate: rightDetails.initiate_PARAM_CHANGE_YN === true ? 'Y' : rightDetails.initiate_PARAM_CHANGE_YN === 'Y' ? 'Y' : '',
      sstId: Number(rightDetails.system_ID),
      username: rightDetails.user_NAME
    };
    CmastService.getUpdate(data)
      .then((response) => {
        setOpenR(false);
        customAlertS('Access updated successfully');
        setRightDetails([]);
      })
      .catch((e) => {
        console.log(e);
        setOpenR(false);
        customAlert('Access could not be updated');
      });
  };

  const handleInputChange1 = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const handleEmployeeSelected = (row) => {
    let r = row.selectedRows[0];
    setCurrUserDetails(r);
    var data = { cmpId: r && r.cmp_ID, username: r && r.user_NAME };
    CmastService.getUserAllSubSystems(data)
      .then((response) => {
        SetUserSubscribedSystems(response.data.filter((s) => s.system_ID === '102'));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const setcurrUser = (val) => {
    let cur = val[0];
    if (cur) {
      setCurrUserId(cur);
    } else return;
  };

  const updateCompany = (messages) => {
    var data = {
      companyName: companyInfo?.companyName,
      shortName: companyInfo?.shortName,
      telephone: companyInfo?.telephone,
      postalAddress: companyInfo?.postalAddress,
      postalCode: companyInfo?.postalCode,
      cellphone1: companyInfo?.cellphone1,
      street: companyInfo?.street,
      cellphone2: companyInfo?.cellphone2,
      town: companyInfo?.town,
      fax: companyInfo?.fax,
      country: companyInfo?.country,
      pin: companyInfo?.pin,
      email: companyInfo?.email,
      nssfNo: companyInfo?.nssfNo,
      website: companyInfo?.website,
      nhifNo: companyInfo?.nhifNo,
      phyLocation: companyInfo?.phyLocation,
      motto: companyInfo?.motto,
      mission: companyInfo?.mission,
      vision: companyInfo?.vision,
      companyValues: companyInfo?.companyValues,
      defaultYn: isChecked ? 'Y' : '',
      nonprofitYn: companyInfo?.nonprofitYn,
      insuranceYn: companyInfo?.insuranceYn,
      emailServerAddress: companyInfo?.emailServerAddress,
      emailServerPort: companyInfo?.emailServerPort,
      emailSenderAddress: companyInfo?.emailSenderAddress,
      defaultAgencyCode: companyInfo?.defaultAgencyCode,
      defaultUwDeptCode: companyInfo?.defaultUwDeptCode,
      defaultClmDeptCode: companyInfo?.defaultClmDeptCode,
      defaultSalesDeptCode: companyInfo?.defaultSalesDeptCode,
      defaultBancassDeptCode: companyInfo?.defaultBancassDeptCode,
      maximumAmountAtHand:companyInfo?.maximumAmountAtHand,
      createdBy: companyInfo?.createdBy !== null || companyInfo?.createdBy !== undefined || companyInfo?.createdBy !== '' ? companyInfo?.createdBy : user?.username,
      createdDate: companyInfo?.createdDate !== '' || companyInfo?.createdDate !== null || companyInfo?.createdDate !== undefined ? new Date(companyInfo?.createdDate) : '',
    };
    UserService.putCompany(cmpId, data)
      .then((response) => {
        sweetAlertHandler({ title: 'Confirmation!!', type: 'success', text: 'Details Updated Successfully' })
        setCompanyInfo(response.data);
      })
      .catch((e) => {
        sweetAlertHandler({ title: 'Confirmation!!', type: 'danger', text: e })
      });
  };

  const updateBranch = (messages) => {
    var data = {
      branchCode: branchDetails.branchCode,
      branchName: branchDetails.branchName,
      branchShortName: branchDetails.branchShortName,
      cmpId: branchDetails.cmpId,
      country: branchDetails.country,
      emailAddress: branchDetails.emailAddress,
      faxNo: branchDetails.faxNo,
      frozen: branchDetails.frozen,
      mobileNo: branchDetails.mobileNo,
      otherBranchCode: branchDetails.otherBranchCode,
      physicalAddress: branchDetails.physicalAddress,
      postalAddress: branchDetails.postalAddress,
      postalCode: branchDetails.postalCode,
      provinceCode: branchDetails.provinceCode,
      regionCode: branchDetails.regionCode,
      telephoneNo: branchDetails.telephoneNo,
      town: branchDetails.town,
      transBranchCode: branchDetails.transBranchCode,
      createdBy: branchDetails.createdBy === '' || branchDetails.createdBy === null || branchDetails.createdBy === undefined ? user?.username : branchDetails.createdBy,
      createdDate: branchDetails.createdDate === '' || branchDetails.createdDate === null || branchDetails.createdDate === undefined ? new Date() : new Date(branchDetails.createdDate),
      headOfficeYn: branchDetails.headOfficeYn,
      canSellYn: branchDetails.canSellYn,
      canOrderYn: branchDetails.canOrderYn,
      frozen: branchDetails.frozen,
      updateBy: user?.id
    };
    UserService.putBranch(branchDetails.brnId, data)
      .then((response) => {
        // var obj={}
        //setBranchDetails(obj);
        //setBranchModal(false);
        //setIsAddingBranch(true);
        getData(branchDetails.brnId)
        sweetAlertHandler({ title: 'Confirmation!!', type: 'success', text: 'Branch Updated Successfully' });
        getBranches();
      })
      .catch((e) => {
        //var obj={}
        //setBranchDetails(obj);
        // setBranchModal(false);
        // setIsAddingBranch(true);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'danger', text: e });
        //getBranches();
      });
  };
  useEffect(() => {
    getUserCompanies();
    dispatch(fetchSystems());
  }, []);

  const getUserCompanies = () => {
    CmastService.getMasterUserComp(user?.id)
      .then((response) => {
        setComp(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const addNewBranch = (messages) => {
    var data = {
      branchCode: branchDetails.branchCode,
      branchName: branchDetails.branchName,
      branchShortName: branchDetails.branchShortName,
      cmpId: cmpId,
      country: branchDetails.country,
      createdBy: branchDetails.createdBy,
      emailAddress: branchDetails.emailAddress,
      faxNo: branchDetails.faxNo,
      frozen: branchDetails.frozen,
      mobileNo: branchDetails.mobileNo,
      otherBranchCode: branchDetails.otherBranchCode,
      physicalAddress: branchDetails.physicalAddress,
      postalAddress: branchDetails.postalAddress,
      postalCode: branchDetails.postalCode,
      provinceCode: branchDetails.provinceCode,
      regionCode: branchDetails.regionCode,
      telephoneNo: branchDetails.telephoneNo,
      town: branchDetails.town,
      transBranchCode: '00',
      headOfficeYn: branchDetails.headOfficeYn,
      canSellYn: branchDetails.canSellYn,
      canOrderYn: branchDetails.canOrderYn,
      frozen: branchDetails.frozen,
    };
    UserService.postBranch(data)
      .then((response) => {
        var obj = {}
        // setBranchDetails(obj);
        //// setBranchModal(false);
        getData(response.data.brnId);
        //setIsAddingBranch(true);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'success', text: 'Branch Added Successfully' });
        getBranches();
      })
      .catch((e) => {
        // var obj={}
        //setBranchDetails(obj);
        // setBranchModal(false);
        // setIsAddingBranch(true);
        sweetAlertHandler({ title: 'Confirmation!!', type: 'danger', text: e });
        console.log(e);
        getBranches();
      });
  };

  const resetBranchDetails = () => {
    setBranchDetails(branchInitialState);
    setIsAddingBranch(true);
    setIsFrozen(false);
  };

  const sweetAlertHandler = (alert) => {
    const MySwal = withReactContent(Swal);
    MySwal.fire({
      title: alert.title,
      text: alert.text,
      type: alert.type
    });
  };
  const defaultSelectedRows = useCallback((row, index) => {
    return row[0] === index;
  }, []);

  const openUserSystemEdit = (row) => {
    setCurrUserId(row);
    setSelectedUsrId(row.usr_ID);
    var data={
      selectedUserId:row.usr_ID,
      selectedUsername:row.user_NAME,
      selectedComp:cmpId,
      isNew:false,
    }
    console.log(data);

    setUsrData(data);
    setOpenUSE(true);
  };

  //POST CMS_USER_SYSTEMS
  const saveUserSystems = (row) => {
    var details = {
      sstId: row.sst_ID,
      usrId: currUsrId.usr_ID,
      cmpId: cmpId,
      createdBy: user?.username
    };
    CmastService.postUserSystems(details)
      .then((response) => {
        setOpenUS(false);
        customAlertS('System attached successfully');
      })
      .catch((e) => {
        console.log(e);
        setOpenUS(false);
        customAlert('System could not be attached');
      });
  };

  const handleFreeze = (e) => {
    let freeze = '';

    setIsFrozen(e.target.checked);
    if (e.target.checked === true) {
      freeze = 'Y';
    }

    const newBranchDetails = () => {

      return { ...branchDetails, frozen: freeze };
    };

    setBranchDetails(newBranchDetails);
  };
  const OpenAddNewUser=()=>{
    setSelectedUsrId('');
    var data={
      selectedUserId:'',
      selectedUsername:'',
      selectedComp:cmpId,
      isNew:true 
    }
    setUsrData(data);
    setOpenUSE(true);
  };

  const PQColumns = [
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
      width: '8rem',
      style: { justifyContent: 'left' }
    },
    {
      name: 'View Details',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => getData(row.brnId)}
          >
            View Details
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

  const cmpSysCol = [
    {
      name: 'Company Id',
      selector: (row) => row.cmp_ID,
      sortable: true
      // width: "4rem",
      // style: { justifyContent: "left", marginLeft: "5px" },
    },
    {
      name: 'System ID',
      selector: (row) => row.sst_ID,
      sortable: true
      // width: "12rem",
      // style: { justifyContent: 'start' }
    },
    {
      name: 'System Name',
      selector: (row) => <div className="text-primary">{row.system_NAME}</div>,
      sortable: true
    }
  ];

  const cmpUsersCol = [
    {
      name: 'Id',
      selector: (row) => row.usr_ID,
      sortable: true,
      width: '3rem'
      // style: { justifyContent: "left", marginLeft: "5px" },
    },
    {
      name: 'User Name',
      selector: (row) => row.user_NAME,
      sortable: true
      // width: "12rem",
      // style: { justifyContent: 'start' }
    },
    {
      name: 'Status',
      selector: (row) => <div>{row.status === 'A' ? 'ACTIVE' : 'INACTIVE'}</div>,
      sortable: true,
      width: '4rem'
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          {/* <Button
            variant={"outline-primary"}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: "10px" }}
            onClick={() => openUserSystems(row)}
          >
            Assign System
          </Button> */}
          <Button
            variant={'outline-success'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => openUserSystemEdit(row)}
          >
            Edit
          </Button>
          <Button
            variant={'outline-danger'}
            className="text-capitalize text-small mx-1"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => sweetAlertHandler(row)}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];
  const userSysCol = [
    {
      name: 'System Name',
      selector: (row) => <div className="text-primary">{row.system_NAME}</div>,
      sortable: true
    },
    {
      name: 'Initiate Changes',
      selector: (row) => <div className="text-primary">{row.initiate_PARAM_CHANGE_YN === 'Y' ? 'YES' : 'NO'}</div>,
      sortable: true
    },
    {
      name: 'Approve Changes',
      selector: (row) => <div className="text-primary">{row.approve_PARAM_CHANGE_YN === 'Y' ? 'YES' : 'NO'}</div>,
      sortable: true
    },
    {
      name: 'Action',
      selector: (row) => (
        <div>
          <Button
            variant={'outline-primary'}
            className="text-capitalize text-small"
            size="sm"
            style={{ fontSize: '10px' }}
            onClick={() => openRightsModal(row)}
          >
            Manage Rights
          </Button>
        </div>
      )
    }
  ];

  return (
      <React.Fragment>
        <Session />
        <Row>
          <Col sm={12}>
            {/* <div className='border border-1 border-secondary p-3 rounded-4'> */}
            <div className=" card p-3">
              <Card className="user-profile-list">
                <Card.Body className="p-2">
                  <div className="fieldset">
                    <div className="legend text-dark" style={{ fontSize: '13px' }}>
                      Company Details
                    </div>
                    <Row>
                      <Col sm={10}>
                        <Row>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="cmpId">
                                Code
                                {/* e.g  PROVIDENT OR PENSION/RETIREMENT BENEFIT:  'P', 'PROVIDENT','R','RETIREMENT BENEFITS'*/}
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="cmpId"
                                name="cmpId"
                                readOnly
                                value={companyInfo?.cmpId}

                              />
                            </div>
                          </Col>
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="companyname">
                                Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="companyName"
                                name="companyName"
                                value={companyInfo?.companyName}
                                onChange={(e) => { handleInputChange(e) }}
                              />
                            </div>
                          </Col>
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="shortName">
                                Short Name
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="shortName"
                                name="shortName"
                                value={companyInfo?.shortName}
                                onChange={(e) => {
                                  handleInputChange(e);
                                }}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="telephone">
                                Telephone
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="telephone"
                                name="telephone"

                                // placeholder="Scheme No"
                                value={companyInfo?.telephone}
                                onChange={(e) => {
                                  handleInputChange(e);
                                }}
                              />
                            </div>
                          </Col>
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="cellphone1">
                                Cellphone 1
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="cellphone1"
                                name="cellphone1"
                                value={companyInfo?.cellphone1}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="cellphone2">
                                Cellphone 2
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="cellphone2"
                                name="cellphone2"
                                value={companyInfo?.cellphone2}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="postaladdress">
                                Postal Address
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="postalAddress"
                                name="postalAddress"
                                // placeholder="Normal/Transfer"
                                value={companyInfo?.postalAddress}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="postalCode">
                                Code
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="postalCode"
                                name="postalCode"
                                value={companyInfo?.postalCode}
                                onChange={(e) => { handleInputChange(e) }}
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="town">
                                Town
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="town"
                                name="town"
                                value={companyInfo?.town}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={4}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="country">
                                Country
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="country"
                                name="country"
                                value={companyInfo?.country}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="street">
                                Street
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="street"
                                name="street"
                                value={companyInfo?.street}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>

                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="fax">
                                Fax
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="fax"
                                name="fax"
                                value={companyInfo?.fax}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="pin">
                                Pin No
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="pin"
                                name="pin"
                                value={companyInfo?.pin}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="nssfNo">
                                Nssf No
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="nssfNo"
                                name="nssfNo"
                                value={companyInfo?.nssfNo}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={2}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="nhifNo">
                                NHIF No
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="nhifNo"
                                name="nhifNo"
                                value={companyInfo?.nhifNo}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="email">
                                Email
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="email"
                                name="email"
                                value={companyInfo?.email}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={3}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="website">
                                Website
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="website"
                                name="website"
                                value={companyInfo?.website}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>

                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="phyLocation">
                                Physical Address
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="phyLocation"
                                name="phyLocation"

                                value={companyInfo?.phyLocation}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="motto">
                                Motto
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="motto"
                                name="motto"
                                value={companyInfo?.motto}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="companyValues">
                                Values
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="companyValues"
                                name="companyValues"
                                value={companyInfo?.companyValues}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="mission">
                                Misson
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="mission"
                                name="mission"
                                value={companyInfo?.mission}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>
                          <Col sm={6}>
                            <div className="form-group fill pb-2">
                              <label className="lb-md" htmlFor="vision">
                                Vision
                              </label>
                              <input
                                type="text"
                                className="form-ins-input-s"
                                id="vision"
                                name="vision"
                                value={companyInfo?.vision}
                                onChange={(e) => { handleInputChange(e); }}
                              />
                            </div>
                          </Col>

                        </Row>
                      </Col>
                      <Col sm={2}>
                        <Row>
                          <img src={image} alt="" className="img-fluid mb-4" />
                        </Row>
                        <Row>


                          <Col sm={12}>
                            <Button

                              className="btn btn-sm btn-success"
                              style={{ fontSize: '15px' }}
                              onClick={() => updateCompany()}
                            >
                              Save Changes
                            </Button>
                          </Col>

                        </Row>
                        <Row></Row>
                      </Col>
                    </Row>

                  </div>

                  {/* ***scheme tabs *** */}
                  <Row className="mt-3">
                    <Col md={12}>
                      <Card className="user-profile my-1 mx-2 ">
                        <ul className="nav nav-tabs profile-tabs nav-fill" id="myTab" role="tablist">
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'home' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('home');
                              }}
                              id="home-tab"
                            >
                              <i className="feather icon-home mr-2 px-2  " />
                              More Info
                            </Link>
                          </li>
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'branches' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('branches');
                              }}
                              id="branches-tab"
                            >
                              <i className="feather icon-file mr-2 px-2" />
                              Branches
                            </Link>
                          </li>
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'systems' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('systems');
                              }}
                              id="systems"
                            >
                              <i className="feather icon-file mr-2 px-2" />
                              Systems
                            </Link>
                          </li>
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'users' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('users');
                              }}
                              id="users"
                            >
                              <i className="feather icon-file mr-2 px-2" />
                              Users
                            </Link>
                          </li>
                          <li className="nav-item">
                            <Link
                              to="#"
                              className={activeProfileTab === 'attachments' ? profileTabActiveClass : profileTabClass}
                              onClick={() => {
                                setActiveProfileTab('attachments');
                              }}
                              id="attachments-tab"
                            >
                              <i className="feather icon-file mr-2 px-2" />
                              Attachments
                            </Link>
                          </li>

                        </ul>
                      </Card>
                    </Col>
                  </Row>
                  {/* ***end scheme tabs *** */}
                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">

                        <div className="fieldset mx-1 mt-2">

                          <Row className='mt-3'>
                            <Col sm={3}>
                              <Row>

                                <div className="form-group fill pb-2">
                                  <label className="lb-md" htmlFor="supplierName">
                                    Default Company?
                                  </label>
                                  <input
                                    type="checkbox"
                                    className="mx-2"
                                    id="defaultYn"
                                    name="defaultYn"
                                    value={isChecked}
                                    checked={isChecked}
                                    onChange={(e) => {
                                      setIsChecked(!isChecked);
                                    }}
                                  />
                                </div>
                              </Row>
                              <Row className='mx-1 mt-2'>

                                <div className="fieldset">
                                  <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                    Arreas of Operation
                                  </div>
                                  <Row>
                                    <div className="form-group fill pb-2">
                                      <label className="lb-md" htmlFor="insuranceYn">
                                        Banking/Insurance
                                      </label>
                                      <select
                                        name="insuranceYn"
                                        className={`form-ins-input-s input1`}
                                        Value={companyInfo?.insuranceYn}
                                        onChange={(e) => {
                                          handleInputChange(e, e.target.value);
                                        }}

                                      >

                                        <option selected={companyInfo?.insuranceYn === 'Y'} value="Y">Yes</option>
                                        <option selected={companyInfo?.insuranceYn === 'N' || companyInfo?.insuranceYn === '' || companyInfo?.insuranceYn === null} value="">No</option>

                                      </select>
                                    </div>
                                  </Row>
                                  <Row>
                                    <div className="form-group fill pb-2">
                                      <label className="lb-md" htmlFor="nonprofitYn">
                                        Non-Profit (NGO)
                                      </label>
                                      <select
                                        name="nonprofitYn"
                                        className={`form-ins-input-s input1`}
                                        Value={companyInfo?.nonprofitYn}
                                        onChange={(e) => {
                                          handleInputChange(e, e.target.value);
                                        }}

                                      >

                                        <option selected={companyInfo?.nonprofitYn === 'Y'} value="Y">Yes</option>
                                        <option selected={companyInfo?.nonprofitYn === 'N' || companyInfo?.nonprofitYn === '' || companyInfo?.nonprofitYn === null} value="">No</option>

                                      </select>
                                    </div>
                                  </Row>
                                </div>

                              </Row>
                            </Col>
                            <Col sm={9}>
                              <Row>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="emailServerAddress">
                                      E-mail Server
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="emailServerAddress"
                                      name="emailServerAddress"
                                      value={companyInfo?.emailServerAddress}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="emailServerPort">
                                      E-mail Server
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="emailServerPort"
                                      name="emailServerPort"
                                      value={companyInfo?.emailServerPort}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="emailSenderAddress">
                                      Default E-Mail Address
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="emailSenderAddress"
                                      name="emailSenderAddress"
                                      value={companyInfo?.emailSenderAddress}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                              </Row>
                              <Row>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="defaultAgencyCode">
                                      Default agency Code
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="defaultAgencyCode"
                                      name="defaultAgencyCode"
                                      value={companyInfo?.defaultAgencyCode}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="defaultUwDeptCode">
                                      Default U/W Department Code
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="defaultUwDeptCode"
                                      name="defaultUwDeptCode"
                                      value={companyInfo?.defaultUwDeptCode}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="defaultClmDeptCode">
                                      Default Claims Department Code
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="defaultClmDeptCode"
                                      name="defaultClmDeptCode"
                                      value={companyInfo?.defaultClmDeptCode}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                              </Row>
                              <Row>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="defaultSalesDeptCode">
                                      Default Sales Department Code
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="defaultSalesDeptCode"
                                      name="defaultSalesDeptCode"
                                      value={companyInfo?.defaultSalesDeptCode}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="defaultBancassDeptCode">
                                      Default Bankassurance Dept Code
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="defaultBancassDeptCode"
                                      name="defaultBancassDeptCode"
                                      value={companyInfo?.defaultBancassDeptCode}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                                <Col sm={4}>
                                  <div className="form-group fill pb-2">
                                    <label className="lb-md" htmlFor="defaultBancassDeptCode">
                                      Maximum Amount At Hand
                                    </label>
                                    <input
                                      type="text"
                                      className="form-ins-input-s input1"
                                      id="maximumAmountAtHand"
                                      name="maximumAmountAtHand"
                                      value={companyInfo?.maximumAmountAtHand}
                                      onChange={(e) => { handleInputChange(e); }}
                                    />
                                  </div>
                                </Col>
                              </Row>
                            </Col>
                          </Row>
                        </div>
                      </div>
                    </div>

                    {/* </Col> */}
                  </Row>
                  <Row>
                    {/* <Col md={3} className="order-md-2"> */}
                    <div className="tab-content">
                      <div className={activeProfileTab === 'branches' ? profilePanActiveClass : profilePanClass} id="branches">
                        <div>
                          <div className=" mx-2 mt-1">
                            <Row>

                              <Col md={8} className="mt-md-4">
                                <DataTable
                                  columns={PQColumns}
                                  data={fillRecords}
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
                                      placeholder="Search..."
                                      autoFocus
                                      value={search}
                                      onChange={(e) => setSearch(e.target.value)}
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
                                  + Add Branch
                                </Button>
                              </Col>
                            </Row>
                          </div>
                        </div>
                      </div>

                      <div className={activeProfileTab === 'systems' ? profilePanActiveClass : profilePanClass} id="systems">
                        <div className="fieldset mx-1 mt-2">
                          <Row>
                            <Col sm={8}>

                              <DataTable
                                columns={cmpSysCol}
                                data={compSystems}
                                dense
                                fixedHeader
                                pagination
                                striped
                                highlightOnHover
                                bordered
                                size="sm"
                                paginationPerPage={5}
                                paginationRowsPerPageOptions={[5, 10, 15]}
                                customStyles={estilos}
                                subHeader
                                subHeaderComponent={
                                  <Button
                                    variant={'outline-primary'}
                                    className="text-capitalize text-small"
                                    size="sm"
                                    style={{ fontSize: '10px' }}
                                    onClick={() => openCompanySystems()}
                                  >
                                    Attach System
                                  </Button>
                                }
                              ></DataTable>
                            </Col>
                          </Row>
                        </div>
                      </div>

                      <div className={activeProfileTab === 'users' ? profilePanActiveClass : profilePanClass} id="users">
                        <div className="fieldset mx-1 mt-2">
                          <Row>
                            <Col sm={6}>
                              <DataTable
                                columns={cmpUsersCol}
                                data={compUsersH}
                                dense
                                fixedHeader
                                pagination
                                striped
                                selectableRows
                                selectableRowsSingle
                                selectableRowsHighlight
                                selectableRowSelected={defaultSelectedRows}
                                onSelectedRowsChange={(row) => {
                                  handleEmployeeSelected(row);
                                  setcurrUser(row.selectedRows);
                                }}
                                highlightOnHover
                                size="sm"
                                paginationPerPage={5}
                                paginationRowsPerPageOptions={[5, 10, 15]}
                                customStyles={estilos}
                                subHeader
                                subHeaderComponent={
                                  <>
                                    <input
                                      type="text"
                                      className="form-control w-25"
                                      placeholder="Search..."
                                      autoFocus
                                      value={searchUserInfo}
                                      onChange={(e) => setUserInfo(e.target.value)}
                                    />
                                    <Button
                                      variant={'outline-primary'}
                                      className="text-capitalize text-small mx-2"
                                      size="sm"
                                      style={{ fontSize: '10px', marginRight: '10px' }}
                                      onClick={() => OpenAddNewUser()}
                                    >
                                      New User
                                    </Button>
                                  </>
                                }
                              ></DataTable>
                            </Col>
                            <Col sm={6}>
                              <h6 className="fw-bold mt-md-3 text-secondary">{currUserDetails && currUserDetails.user_NAME} - System Rights</h6>
                              <hr className="my-0 bg-secondary" style={{ height: '1px' }} />
                              <DataTable
                                columns={userSysCol}
                                data={usrSubSystems}
                                dense
                                fixedHeader
                                pagination
                                striped
                                highlightOnHover
                                bordered
                                size="sm"
                                paginationPerPage={5}
                                paginationRowsPerPageOptions={[5, 10, 15]}
                                customStyles={estilos}
                                subHeader
                                subHeaderComponent={
                                  <>
                                    <Button
                                      variant={'outline-primary'}
                                      className="text-capitalize text-small"
                                      size="sm"
                                      style={{ fontSize: '10px', marginRight: '10px' }}
                                      onClick={() => setOpenUR(true)}
                                    >
                                      Add User Right
                                    </Button>
                                    <Button
                                      variant={'outline-primary'}
                                      className="text-capitalize text-small"
                                      size="sm"
                                      style={{ fontSize: '10px' }}
                                      onClick={() => fetchUserUnsubscribedSystems()}
                                    >
                                      Attach System
                                    </Button>
                                  </>
                                }
                              ></DataTable>
                            </Col>
                          </Row>
                        </div>
                      </div>

                    </div>

                    {/* </Col> */}
                  </Row>

                </Card.Body>
              </Card>
            </div>
          </Col>
        </Row>
        {branchModal === true ?
          <Modal
            size="lg"
            show={branchModal}
            onHide={() => {
              setBranchModal(false);
              resetBranchDetails()
            }}
            backdrop="static">
            <Modal.Header closeButton>
              <Modal.Title as="h6">Branch Details</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <div className=' p-3' >

                  <Row>
                    <Col sm={2}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="branchCode">
                          Branch Code
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="branchCode"
                          name="branchCode"
                          value={branchDetails.branchCode}
                          placeholder="Branch Code"
                          readOnly={!isAddingBranch}
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Branch Name
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="branchName"
                          name="branchName"
                          value={branchDetails.branchName}
                          placeholder="Branch Name"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Short Name
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="branchShortName"
                          name="branchShortName"
                          value={branchDetails.branchShortName}
                          placeholder="Short Name"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>

                  </Row>
                  <Row>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Region
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="regionCode"
                          name="regionCode"
                          value={branchDetails.regionCode}
                          placeholder="Region Code"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                    <Col sm={9}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Physical Address
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="physicalAddress"
                          name="physicalAddress"
                          value={branchDetails.physicalAddress}
                          placeholder="Physical Address"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                  </Row>

                  <Row>
                    <Col sm={5}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Postal Address
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="postalAddress"
                          name="postalAddress"
                          value={branchDetails.postalAddress}
                          placeholder="Postal Address"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                    <Col sm={3}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="postalCode"
                          name="postalCode"
                          value={branchDetails.postalCode}
                          placeholder="Postal Code"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Town
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="town"
                          name="town"
                          value={branchDetails.town}
                          placeholder="Town"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>

                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Country
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="country"
                          name="country"
                          value={branchDetails.country}
                          placeholder="Country"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>

                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Tel
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="telephoneNo"
                          name="telephoneNo"
                          value={branchDetails.telephoneNo}
                          placeholder="Telephone No"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Fax No
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="faxNo"
                          name="faxNo"
                          value={branchDetails.faxNo}
                          placeholder="Fax No"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          Cell
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="mobileNo"
                          name="mobileNo"
                          value={branchDetails.mobileNo}
                          placeholder="Mobile No"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="shopName">
                          EMail
                        </label>
                        <input
                          type="text"
                          className="form-ins-input-s input1"
                          id="emailAddress"
                          name="emailAddress"
                          value={branchDetails.emailAddress}
                          placeholder="Email"
                          onChange={(e) => { handleBranchInputChange(e) }}
                        />
                      </div>

                    </Col>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="headOfficeYn">
                          Head Office?
                        </label>
                        <select
                          name="headOfficeYn"
                          className={`form-ins-input-s input1`}
                          Value={branchDetails.headOfficeYn}
                          onChange={(e) => {
                            handleBranchInputChange(e);
                          }}

                        >

                          <option selected={branchDetails.headOfficeYn === 'Y'} value="Y">Yes</option>
                          <option selected={branchDetails.headOfficeYn === '' || branchDetails.headOfficeYn === null || branchDetails.headOfficeYn === undefined || branchDetails.headOfficeYn === 'N'} value="N">No</option>

                        </select>
                      </div>
                    </Col>
                  </Row>
                  <Row>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="canSellYn">
                          Can Sell?
                        </label>
                        <select
                          name="canSellYn"
                          className={`form-ins-input-s input1`}
                          Value={branchDetails.canSellYn}
                          onChange={(e) => {
                            handleBranchInputChange(e);
                          }}

                        >
                          <option selected={branchDetails.canSellYn === 'Y'} value="Y">Yes</option>
                          <option selected={branchDetails.canSellYn === '' || branchDetails.canSellYn === null || branchDetails.canSellYn === undefined || branchDetails.canSellYn === 'N'} value="N">No</option>

                        </select>
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="canOrderYn">
                          Can Order?
                        </label>
                        <select
                          name="canOrderYn"
                          className={`form-ins-input-s input1`}
                          Value={branchDetails.canOrderYn}
                          onChange={(e) => {
                            handleBranchInputChange(e);
                          }}

                        >
                          <option selected={branchDetails.canOrderYn === 'Y'} value="Y">Yes</option>
                          <option selected={branchDetails.canOrderYn === '' || branchDetails.canOrderYn === null || branchDetails.canOrderYn === undefined || branchDetails.canOrderYn === 'N'} value="N">No</option>

                        </select>
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="form-group fill pb-2">
                        <label className="lb-md" htmlFor="frozen" style={{ color: "white" }}>
                          .
                        </label>
                        <br ></br>
                        <label className="lb-md" htmlFor="frozen">
                          frozen?
                        </label>
                        <input
                          type="checkbox"
                          className="input1 mx-2"
                          id="frozen"
                          name="frozen"
                          defaultChecked={branchDetails.frozen === 'Y' ? true : false}
                          onChange={(e) => {
                            handleFreeze(e);
                          }}
                        />
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>
              <div>
              </div>

            </Modal.Body>
            <Modal.Footer>
              <div hidden={!isAddingBranch}>
                <Button
                  style={{
                    border: '2px solid #4099ff',
                    float: 'right',
                    padding: '0.375rem 0.95rem',
                    fontWeight: 400,
                    textAlign: 'center',
                    fontSize: '0.875rem',
                    borderRadius: '5px',
                    background: 'transparent',

                  }
                  }
                  onClick={() => addNewBranch()}
                >
                  Add Branch
                </Button>
              </div>
              <div hidden={isAddingBranch}>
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
                  }
                  }
                  onClick={() => updateBranch()}
                >
                  Save Chages
                </Button>
              </div>
              <Button
                variant={'outline-danger'}
                // className="text-capitalize text-small mx-1"
                size="sm"
                style={{ fontSize: '14px' }}
                onClick={() => { setBranchModal(false); resetBranchDetails() }}
              >
                <BackspaceReverseFill size={15} /> Close </Button>
            </Modal.Footer>
          </Modal>
          : ''}



        <Modal
          size="md"
          show={openCS}
          onHide={() => {
            setOpenCS(false);
          }}
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">Attach System</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="">
              <div className="auth-content text-center">
                <div className=" auth-content">
                  <img src={authLogoDark} width={250} alt="" className="img-fluid mb-4 d-block d-xl-none d-lg-none" />

                  <div className="row ">
                    <div className="col-md-12">
                      <h5>Unsubscribed Systems</h5>
                      <Row>
                        <Table responsive size="sm" striped hover bordered>
                          <thead>
                            <tr style={{ fontSize: '12px', fontWeight: 'bolder' }}>
                              <th>Id</th>
                              <th>System Name</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {compUSystems.map((s, index) => (
                              <tr key={index} style={{ fontSize: '10px' }}>
                                <td>{s.sst_ID}</td>
                                <td className="text-start">{s.system_NAME}</td>
                                <td>
                                  <Button
                                    variant={'outline-primary'}
                                    className="text-capitalize text-small rounded-3"
                                    size="sm"
                                    style={{ fontSize: '10px' }}
                                    onClick={() => saveCompanySystems(s)}
                                  >
                                    Attach
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </Row>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Modal.Body>
        </Modal>

        <Modal
          size="md"
          show={openUR}
          onHide={() => {
            setOpenUR(false);
            setData([]);
          }}
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">User</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="r">
              <div className="auth-content text-center">
                <div className=" auth-content">
                  <img src={authLogoDark} width={250} alt="" className="img-fluid mb-4 d-block d-xl-none d-lg-none" />
                  <form>
                    <div className="input-group mb-3">
                      <input
                        type="text"
                        name="username"
                        value={currUserDetails && currUserDetails.user_NAME}
                        onChange={handleInputChange1}
                        className="form-control"
                        style={{ fontWeight: 'bold', fontSize: '14px' }}
                        placeholder="username"
                        autoComplete="off"
                      />
                    </div>

                    <button type="button" onClick={createUserRight} className="btn btn-primary btn-block mb-4">
                      Add
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </Modal.Body>
        </Modal>
        <Modal
          size="md"
          show={openUS}
          onHide={() => {
            setOpenUS(false);
            setData([]);
          }}
        >
          <Modal.Header closeButton>
            <Modal.Title as="h6">{currUsrId.user_NAME}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="">
              <div className="auth-content text-center">
                <div className=" auth-content">
                  <img src={authLogoDark} width={250} alt="" className="img-fluid mb-4 d-block d-xl-none d-lg-none" />

                  <div className="row ">
                    <div className="col-md-3" hidden>
                      <div className="form-group fill pb-2">
                        <label className="floating-label ms-0">Company Id</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          id="companyName"
                          name="companyName"
                          value={currUsrId.cmp_ID}
                          placeholder="campany name"
                          readOnly
                        />
                      </div>
                      <div className="form-group fill pb-2">
                        <label className="floating-label" style={{ marginLeft: 0 }}>
                          User Id
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          id="companyName"
                          name="companyName"
                          value={currUsrId.usr_ID}
                          placeholder="campany name"
                          readOnly
                        />
                      </div>
                    </div>
                    <div className="col-md-12">
                      {/* <h5>User Subscribed Systems</h5>
                    <Row>
                      <Table responsive size="sm" striped hover bordered>
                        <thead>
                          <tr
                            style={{ fontSize: "12px", fontWeight: "bolder" }}
                          >
                            <th>Id</th>
                            <th>System Name</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {usrSubSystems.map((s, index) => (
                            <tr key={index} style={{ fontSize: "10px" }}>
                              <td>{s.system_ID}</td>
                              <td className="text-start">{s.system_NAME}</td>
                              <td>
                                <Button
                                  variant={"outline-danger"}
                                  className="text-capitalize text-small rounded-3"
                                  size="sm"
                                  style={{ fontSize: "10px" }}
                                  // onClick={() => ''}
                                >
                                  Disable
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </Row> */}
                      <h5>Unsubscribed Systems</h5>
                      <Row>
                        <Table responsive size="sm" striped hover bordered>
                          <thead>
                            <tr style={{ fontSize: '12px', fontWeight: 'bolder' }}>
                              <th>Id</th>
                              <th>System Name</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {unSubSystems.map((s, index) => (
                              <tr key={index} style={{ fontSize: '10px' }}>
                                <td>{s.sst_ID}</td>
                                <td className="text-start">{s.system_NAME}</td>
                                <td>
                                  <Button
                                    variant={'outline-primary'}
                                    className="text-capitalize text-small rounded-3"
                                    size="sm"
                                    style={{ fontSize: '10px' }}
                                    onClick={() => saveUserSystems(s)}
                                  >
                                    Attach
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </Row>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Modal.Body>
        </Modal>

        <Modal
          size="md"
          show={openR}
          onHide={() => {
            setData([]);
            setOpenR(false);
          }}
        >
          <Modal.Header closeButton>{currUserDetails && currUserDetails.user_NAME}</Modal.Header>
          <Modal.Body>
            <div className="">
              <div className="auth-content text-center">
                <div className=" auth-content">
                  <div className="row">
                    <div class="form-check form-switch col-md-6">
                      <input
                        class="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="initiate_PARAM_CHANGE_YN"
                        name="initiate_PARAM_CHANGE_YN"
                        checked={rightDetails.initiate_PARAM_CHANGE_YN}
                        onChange={(e) => handleCheckChange1(e)}
                      />
                      <label class="form-check-label">Edit Rights?</label>
                    </div>
                    <div class="form-check form-switch col-md-6">
                      <input
                        class="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="approve_PARAM_CHANGE_YN"
                        name="approve_PARAM_CHANGE_YN"
                        checked={rightDetails.approve_PARAM_CHANGE_YN}
                        onChange={(e) => handleCheckChange1(e)}
                      />
                      <label class="form-check-label">Approval Rights?</label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant={'outline-primary'}
              className="text-capitalize text-small"
              size="sm"
              style={{ fontSize: '10px' }}
              onClick={() => fetchUserRights()}
            >
              Update
            </Button>
          </Modal.Footer>
        </Modal>

        <Modal
        size="xl"
        show={openUSE}
        onHide={() => {
          setData([]);
          setAdminYN("");
          setOpenUSE(false);
        }}
      >
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body>
          <UserDetails data={usrData} />
          </Modal.Body>
      </Modal>

      </React.Fragment>

  );
};

export default CompanyDash;
