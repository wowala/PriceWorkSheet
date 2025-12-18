import React, { useState, useEffect, useCallback } from "react";

import userStates from './UserStates';
import useAuth from "../../hooks/useAuth";
import { Row, Card, Col } from "react-bootstrap";
import cmastService from "../../services/cmast-service";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import '../custom.scss';
import image from '../../assets/images/user/user-3.png';
import UserService from '../../services/user-service';
import { Link, useNavigate } from 'react-router-dom';
import { IMGURL } from '../../config/constant'
import UserBranches from "./UserBranches";
import UserSystems from "./UserSystems";
import { fabClasses } from "@mui/material";
import userService from "../../services/user-service";


const UserDetails = (props) => {

    const [compUser, setCompUser] = useState(userStates.UserInitialState);
    const { user } = useAuth();
    const [isFrozen, setIsFrozen] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [previewSignature, setPreviewSignature] = useState(null);
    const [fil, setFil] = useState('');
    const [userData, setUserData] = useState([])
    const [activeProfileTab, setActiveProfileTab] = useState('home');
    const profileTabClass = 'nav-link text-reset';
    const profileTabActiveClass = 'nav-link text-reset active';
    const profilePanClass = 'tab-pane fade';
    const profilePanActiveClass = 'tab-pane fade show active';
    const [isNew, setIsNew]=useState(true);
    const [newUsrId, setNewUsrId]=useState('');
    const [newData, setNewData]=useState({});
    

    const failureHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
            icon: "error",
            confirmButtonColor: '#f26d74',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ok!',
        });
    };
    const successHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type,
            icon: "success",
            confirmButtonColor: '#917917',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ok!',
        });
    };

    const getUserDetails = () => {
        if (props.data.isNew === true) {
            setCompUser(userStates.UserInitialState);
        }
        else {
            cmastService.getUserById(props.data.selectedUserId).
                then((re) => {
                    setCompUser(re.data);
                }).catch((e) => {
                    console.log(e);
                });
        }
    };
   

    useEffect(() => {
        getUserDetails();

    }, []);

    const handleInputChange = (e) => {
        e.preventDefault();
        const { name, value } = e.target;
        setCompUser({ ...compUser, [name]: value, cmpId:props.data.selectedComp });
    };

    const handleFreeze = (e) => {
        let freeze = '';

        setIsFrozen(e.target.checked);
        if (e.target.checked === true) {
            freeze = 'Y';
        }
    };

    const handleSelectImage = (event) => {
        const file = event.target.files[0];
        setFil(event.target.files[0]);
        const fileReader = new FileReader();
        fileReader.addEventListener('load', () => {
            setPreviewImage(fileReader.result);
        });
        fileReader.readAsDataURL(file);
    };

    const handleUploadImage = () => {
        if (fil) {
            UserService.uploadFile(fil)
                .then((response) => {
                    setCompUser({ ...compUser, photoUrl: response.data })
                  

                })
                .catch((e) => {
                    console.log(e);
                });
        } else alert('nofile');
    };

    const handleUploadSignatureChange = () => {
        if (fil) {
            UserService.uploadFile(fil)
                .then((response) => {
                   
                    setCompUser({ ...compUser, signatureUrl: response.data });
                })
                .catch((e) => {
                    console.log(e);
                });
        } else alert('nofile');
    };

    const updateUserImg = async (name) => {
        var data = { photoUrl: name, id: user?.id }
        await UserService.updateUserImg(data)
            .then((response) => {
                sweetAlertHandler({ title: 'Updated', type: 'danger', text: 'Image Updated Successfully' })
            })
            .catch((e) => {
                console.log(e);
            });
    };

    const saveUserDetails=()=>{

            cmastService.postUser(compUser)
            .then((re)=>{
                console.log(re.data);
                setIsNew(false);
                setNewUsrId(re.data.id);

                var d={
                    cmpId:props.data.selectedComp,
                    usrId:re.data.id,
                    createdBy:user.username,
                    modifiedBy:user.username,
                    adminYN:re.data.adminYn
                }
                console.log(d);
                userService.postUserComp(d)
                .then((re)=>{
                    var data1={
                        selectedUserId:re.data.id,
                        selectedUsername:re.data.username,
                        selectedComp:props.data.selectedComp,
                        isNew:false
                      }
                      setNewData(data1);
                    successHandler({title:'Details Saved', type:'success', text:'User Details Saved Successfully'});
                }).catch((e)=>{
                    failureHandler({title:'Error', type:'danger', text:e});
                })
               
            }).catch((e)=>{
                failureHandler({title:'Error', type:'danger', text:e});
            });
    };

    const updateDetails=()=>{
        if(previewImage){
            handleUploadImage();
        };

        if (previewSignature){
            handleUploadSignatureChange();
        }
        cmastService.putUser(props.data.selectedUserId, compUser)
        .then((re)=>{
           // props.data.isNew=false;
            successHandler({title:'Details Updated', type:'success', text:'User Details Saved Successfully'});
        }).catch((e)=>{
            failureHandler({title:'Error', type:'danger', text:e});
        });
    }

    const sweetAlertHandler = (alert) => {
        const MySwal = withReactContent(Swal);
        MySwal.fire({
            title: alert.title,
            text: alert.text,
            type: alert.type
        });
    };


    return (
        <React.Fragment>
            {user ? (
                <>



                    <Card className="user-profile-list">
                        <Card.Body className="p-2">
                            <div className="fieldset">
                                <div className="legend text-dark" style={{ fontSize: '13px' }}>
                                    User Details
                                </div>
                                <Row>
                                    <Col sm={9}>
                                        <Row>
                                            <Col sm={3}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="username">
                                                        User Name
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s"
                                                        id="username"
                                                        name="username"
                                                        readOnly={!props.data.isNew}
                                                        value={compUser?.username}
                                                        onChange={(e) => {
                                                            handleInputChange(e);
                                                        }}


                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={4}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="longName">
                                                        Long Name
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s"
                                                        id="longName"
                                                        name="longName"
                                                        value={compUser?.longName}
                                                        onChange={(e) => { handleInputChange(e) }}

                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={2}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="initials">
                                                        Initials
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s"
                                                        id="initials"
                                                        name="initials"
                                                        value={compUser?.initials}
                                                        onChange={(e) => { handleInputChange(e) }}

                                                    />
                                                </div>
                                            </Col>

                                            <Col sm={3}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="title">
                                                        Title
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s"
                                                        id="title"
                                                        name="title"
                                                        value={compUser?.title}
                                                        onChange={(e) => { handleInputChange(e) }}

                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col sm={2}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="status">
                                                        Status
                                                    </label>
                                                    <select
                                                        name="status"
                                                        className={`form-ins-input-s input1`}
                                                        Value={compUser?.status}
                                                        onChange={(e) => {
                                                            handleInputChange(e);
                                                        }}

                                                    >

                                                        <option selected={compUser?.status === 'A'} value="A">Active</option>
                                                        <option selected={compUser?.status === 'I'} value="I">Inactive</option>

                                                    </select>
                                                </div>

                                            </Col>

                                            <Col sm={2}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="adminYn">
                                                        Admin?
                                                    </label>
                                                    <select
                                                        name="adminYn"
                                                        className={`form-ins-input-s input1`}
                                                        Value={compUser?.adminYn}
                                                        onChange={(e) => {
                                                            handleInputChange(e);
                                                        }}

                                                    >

                                                        <option selected={compUser?.adminYn === 'Y'} value="Y">Yes</option>
                                                        <option selected={compUser?.adminYn === ''} value="">No</option>

                                                    </select>
                                                </div>

                                            </Col>
                                            <Col sm={3}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="email">
                                                        E-Mail
                                                    </label>
                                                    <input
                                                        type="email"
                                                        className="form-ins-input-s"
                                                        id="email"
                                                        name="email"
                                                        value={compUser?.email}
                                                        onChange={(e) => {
                                                            handleInputChange(e);
                                                        }}

                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={3}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="phone">
                                                        Phone
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-ins-input-s"
                                                        id="phone"
                                                        name="phone"
                                                        value={compUser?.phone}
                                                        onChange={(e) => {
                                                            handleInputChange(e);
                                                        }}

                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={2}>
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
                                                        id="frozenYn"
                                                        name="frozenYn"
                                                        defaultChecked={compUser?.frozenYn === 'Y' ? true : false}
                                                        onChange={(e) => {
                                                            handleFreeze(e);
                                                        }}
                                                    />
                                                </div>
                                            </Col>

                                        </Row>
                                    </Col>
                                    <Col sm={3}>


                                        <Row>

                                            {props.data.isNew ===false || isNew===false ?
                                                <div className="upload mb-3">
                                                    <label className="lb-md" htmlFor="emailForPassword"> Image</label>
                                                    {previewImage ? (
                                                        <img src={previewImage} style={{ width: 100, height: 100 }} alt="" />
                                                    ) : compUser?.photoUrl !== "" || compUser?.photoUrl !== null || compUser?.photoUrl !== undefined ? (
                                                        <img src={IMGURL + compUser?.photoUrl} style={{ width: 100, height: 100 }} alt="" />
                                                    ) : (
                                                        <img src={image} style={{ width: 100, height: 100 }} alt="" />
                                                    )}

                                                    <div className="round">
                                                        <input type="file" onChange={handleSelectImage} />
                                                        <i className="fa fa-camera" style={{ color: '#fff' }}></i>
                                                    </div>
                                                </div>
                                                : ''
                                            }

                                        </Row>

                                        <Row hidden={!props.data.isNew || !isNew }>
                                            <Col sm={12}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="generateButton"></label>
                                                    <input
                                                        style={{ backgroundColor: '#454bad', color: 'white', fontSize: '14px' }}
                                                        type="button"
                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                        id="genQuote"
                                                        name="genQuote"
                                                        value="Add User"
                                                    onClick={() => saveUserDetails  ()}
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row hidden={props.data.isNew===false?'':isNew===false?'':'hidden'}>
                                            <Col sm={12}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="generateButton"></label>
                                                    <input
                                                        style={{ backgroundColor: '#454bad', color: 'white', fontSize: '14px' }}
                                                        type="button"
                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                        id="genQuote"
                                                        name="genQuote"
                                                        value="Save Changes"
                                                    onClick={() => saveUserDetails  ()}
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            </div>
                            <Row className="user-profile my-1 mx-2 ">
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
                                            Security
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
                                            id="systems-tab"
                                        >
                                            <i className="feather icon-file mr-2 px-2" />
                                            Systems
                                        </Link>
                                    </li>

                                </ul>
                            </Row>
                            {props.data.isNew ===false||isNew===false?


                                <div className="tab-content mt-3">
                                    <div className={activeProfileTab === 'home' ? profilePanActiveClass : profilePanClass} id="home">
                                        <div>
                                            <div className=" mx-1 mt-1"></div>
                                        </div>
                                        <Row>
                                            {/* <Col sm={3}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="generateButton" style={{ color: "white" }}>.</label>
                                                    <input
                                                        style={{ backgroundColor: '#454bad', color: 'white', fontSize: '14px' }}
                                                        type="button"
                                                        className="form form-control form-control-sm btn-sm btn-round"
                                                        id="genQuote"
                                                        name="genQuote"
                                                        value="Send Password Reset Link"
                                                    // onClick={() => updateStockQuote()}
                                                    />
                                                </div>
                                            </Col> */}
                                            <Col sm={3}>
                                                <div className="form-group fill pb-2">
                                                    <label className="lb-md" htmlFor="emailForPassword"> Password Reset Email</label>
                                                    <input

                                                        type="email"
                                                        className="form-ins-input-s"
                                                        id="emailForPassword"
                                                        name="emailForPassword"
                                                        value={compUser?.emailForPassword}
                                                        onChange={(e) => {
                                                            handleInputChange(e);
                                                        }}
                                                    />
                                                </div>
                                            </Col>
                                            <Col sm={3}>
                                                <div className="upload mb-3">
                                                    <label className="lb-md" htmlFor="emailForPassword"> Signature</label>

                                                    {previewImage ? (
                                                        <img src={previewImage} style={{ width: 100, height: 100 }} alt="" />
                                                    ) : compUser?.photoUrl !== "" || compUser?.photoUrl !== null || compUser?.photoUrl !== undefined ? (
                                                        <img src={IMGURL + compUser?.photoUrl} style={{ width: 100, height: 100 }} alt="" />
                                                    ) : (
                                                        <img src={image} style={{ width: 100, height: 100 }} alt="" />
                                                    )}

                                                    <div className="round">
                                                        <input type="file" onChange={handleSelectImage} />
                                                        <i className="fa fa-camera" style={{ color: '#fff' }}></i>
                                                    </div>
                                                </div>
                                            </Col>
                                        </Row>
                                    </div>
                                </div>

                                : ''
                            }

                            {props.data.isNew ===false||isNew==false ?


                                <div className="tab-content mt-3">
                                    <div className={activeProfileTab === 'branches' ? profilePanActiveClass : profilePanClass} id="branches">
                                        <div>
                                            <div className=" mx-1 mt-1"></div>
                                        </div>
                                        {props.data.isNew===false||isNew===false?
                                        <UserBranches data={props.data.isNew===false? props.data:newData} />:''
                                        }
                                        
                                    </div>
                                </div>
                                : ''
                            }

                            {props.data.isNew === false||isNew===false?


                                <div className="tab-content mt-3">
                                    <div className={activeProfileTab === 'systems' ? profilePanActiveClass : profilePanClass} id="systems">
                                        <div>
                                            <div className=" mx-1 mt-1"></div>
                                        </div>
                                        {props.data.isNew===false||isNew===false?
                                        <UserSystems data={props.data.isNew===false? props.data:newData} />:''
                                        }
                                    </div>
                                </div>
                                : ''
                            }
                        </Card.Body>
                    </Card>
                </>
            ) : (
                ''
            )}

        </React.Fragment>
    );
};

export default UserDetails;