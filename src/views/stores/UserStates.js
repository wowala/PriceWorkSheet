
    const UserInitialState ={
        longName: '',
        status: 'A',
        password: '',
        email: '',
        phone: '',
        rank: '',
        adminYn: '',
        userName: '',
        createdBy: '',
        creationDate: new Date(),
        updateBy: '',
        updateDate: new Date(),
        usrEmployeeCode: '',
        frozenYn: '',
        restrictUserCompanies: '',
        restrictUserBranches: '',
        restrictUserDepts: '',
        restrictUserAgents: '',
        initials: '',
        cmpId: '',
        photoUrl: '',
        signatureUrl: '',
        approveActivitiesYn: '',
        closeActivityYear: '',
        approveDeposits: '',
        approveDepositLimit: null,
        tempCol: '',
        emailForPassword: '',
        forceNewPasswordYn: '',
        passwordExpiryDate: null,
        emailCorrespondYn: '',
        designation: '',
        title: '',
        restrictDefaultCustCode: '',
        defaultCustCode: '',
        maxSessions: '',
        defaultReportServer: '',
        reverseReceiptYn: '',
        lockedYn: '',
        lockStartDate: null,
        lockEndDate: null,
        prepareCommissionsYn: '',
        confirmCommissionsYn: '',
        checkCommissionsYn: '',
        approveCommissionsYn: '',
        userUploadPath: '',
        role: '',
        otp: '',
        tokenExpiry: null,
        resetToken: ''
    };

    const UserBranchInitialState={
        cmpId:'',
        usrId:'',
        effectiveFrom:new Date(),
        effectiveTo:new Date(),
        createdBy:'',
        createdDate: new Date(),
        modifiedBy:'',
        modifiedDate:new Date()
    };

    const userSystemsInitialState={
        ussId:'',
        sstId:'',
        usrId:'',
        effectiveFrom:new Date(),
        effectiveTo: new Date(Date.parse("31 Dec 2099")),
        createdBy:'',
        creationDate:new Date(),
        updateBy:'',
        updateDate:new Date(),
        accessCodeId:'',
        cmpId:''
    };

    const UserRightsInitialState={
        id:'',
        sstId:'',
        username:'',
        viewOnlyYN:'',
        initiateParamChangeYN:'',
        approveParamChangeYN:'',
        verifyParamChangeYN:'',
        approveDiscountYn:'',
        cmpId:''
    };

    export default {
        UserInitialState,
        UserBranchInitialState,
        userSystemsInitialState,
        UserRightsInitialState
    }
       
    
