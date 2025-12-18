const Validation = (customer) => {
    let errors = {};

    if (!customer.firstName) {
      errors.firstName = 'First Name required';
    }

    if (!customer.dob) {
      errors.dob = 'D.O.B required';
    }

    if (!customer.idNumber) {
      errors.idNumber = 'National Id required';
    }

    if (!customer.pinNumber) {
      errors.pinNumber = 'PIN required';
    }

    if (!customer.email) {
      errors.email = 'Email required';
    }

    if (!customer.mobileNumber) {
      errors.mobileNumber = 'Mobile Number required';
    }

    if (!customer.postalAddress) {
      errors.postalAddress = 'Address can not be empty';
    }

    if (!customer.location) {
      errors.location = 'Location required';
    }

    if (!customer.county) {
      errors.county = 'County required';
    }

    if (!customer.village) {
      errors.village = 'Village required';
    }

    if (!customer.postalCode) {
      errors.postalCode = 'Postal Code required';
    }
    
    if (!customer.town) {
      errors.town = 'Town required';
    }

    if (!customer.country) {
      errors.country = 'Country required';
    }

    // if (customer.pinNumber && user?.users.find((p) => p.pinNumber === customer.pinNumber)) {
    //   errors.pinNumber = 'pin number already exist';
    // }

    return errors;
  };
  export default Validation;