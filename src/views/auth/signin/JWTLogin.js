import React from 'react';
import { Row, Col, Alert, Button } from 'react-bootstrap';
import * as Yup from 'yup';
import { Formik } from 'formik';
import useAuth from '../../../hooks/useAuth';
import useScriptRef from '../../../hooks/useScriptRef';
import { NavLink } from 'react-router-dom';

const JWTLogin = ({ className, ...rest }) => {
  const { login } = useAuth();
  const scriptedRef = useScriptRef();

  return (
    <Formik
      initialValues={{
        email: '',
        password: '',
        submit: null
      }}
      validationSchema={Yup.object().shape({
        email: Yup.string().min(5).required('Username is required'),
        password: Yup.string().max(255).required('Password is required')
      })}
      onSubmit={async (values, { setErrors, setStatus, setSubmitting }) => {
        try {
          await login(values.email, values.password);

          if (scriptedRef.current) {
            setStatus({ success: true });
            setSubmitting(false);
          }
        } catch (err) {
          console.error(err);
          if (scriptedRef.current) {
            setStatus({ success: false });
            setErrors({ submit: err.message });
            setSubmitting(false);
          }
        }
      }}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit} className={className} {...rest}>
          <div className="form-group mb-3">
            <input
              className="form-control"
              error={touched.email && errors.email}
              label="Email Address / Username"
              name="email"
              onBlur={handleBlur}
              onChange={handleChange}
              type="text"
              value={values.email}
              placeholder='username'
            />
            {touched.email && errors.email && <small class="text-danger form-text">{errors.email}</small>}
          </div>
          <div className="form-group mb-4">
            <input
              className="form-control"
              error={touched.password && errors.password}
              label="Password"
              name="password"
              onBlur={handleBlur}
              onChange={handleChange}
              type="password"
              value={values.password}
              placeholder='password'
            />
            {touched.password && errors.password && <small class="text-danger form-text">{errors.password}</small>}
          </div>

          <div className="custom-control custom-checkbox  text-left mb-4 mt-2">
            <input type="checkbox" className="custom-control-input" id="customCheck1" />
            <label className="custom-control-label mx-2" htmlFor="customCheck1">
              Save credentials.
            </label>
          </div>

          {errors.submit && (
            <Col sm={12}>
              <Alert>{errors.submit}</Alert>
            </Col>
          )}

          <Row>
            <Col mt={2} sm={12}>
              <Button
                className="btn-block rounded-3 text-light"
                disabled={isSubmitting}
                size="large"
                type="submit"
                // variant="dark"
                style={{ width: '250px', height: '40px', backgroundColor: '#6a9d67', borderColor: 'transparent' }}
              >
                Signin
              </Button>
            </Col>
          </Row>
          <p className="mb-2 text-muted">
                Forgot password?{' '}
                <NavLink to="/auth/reset-password-1" className="f-w-400">
                  Reset
                </NavLink>
              </p>

          {/* <Row>
            <Col sm={12}>
              <h6 className="my-3"> OR </h6>
            </Col>
          </Row> */}

          {/* <Row>
            <Col sm={12}>
              <Button variant="outline-secondary" className="rounded-3" style={{ width: '250px', height: '40px' }}>
                <i className="fa fa-lock" /> Sign in with Google
              </Button>
            </Col>
          </Row> */}
        </form>
      )}
    </Formik>
  );
};

export default JWTLogin;
