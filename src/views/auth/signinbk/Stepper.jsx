import { Box, Button, CardContent, CircularProgress, Grid, Step, StepLabel, Stepper } from '@material-ui/core';
import { Field, Form, Formik } from 'formik';
import { CheckboxWithLabel, TextField } from 'formik-material-ui';
import { Row, Col } from 'react-bootstrap';
import React, { useState } from 'react';
import { mixed, number, object } from 'yup';

const sleep = (time) => new Promise((acc) => setTimeout(acc, time));

const Home = () => {
  return (
    <CardContent>
      <FormikStepper
        initialValues={{
          firstName: '',
          middleName: '',
          lastName: '',
          millionaire: false,
          money: 0,
          description: ''
        }}
        onSubmit={async (values) => {
          await sleep(3000);
          console.log('values', values);
        }}
      >
        <FormikStep label="Company Details">
          <Box paddingBottom={2}>
          <Row>
            <Col sm={6}>
              <Field fullWidth size="small" name="name" component={TextField} label="Name" />
            </Col>
            <Col sm={3}>
              <Field fullWidth size="small" name="shortName" component={TextField} label="Short Name" />
            </Col>
            <Col sm={3}>
            <Field name="defaultCompany" type="checkbox" component={CheckboxWithLabel} Label={{ label: 'default company ?' }} />
            </Col>
            </Row>
           </Box>
           <Box paddingBottom={2}>
            <Row>
              <Col sm={4}>
                <Field fullWidth size="small" name="address" component={TextField} label="Postal Address" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="postalCode" component={TextField} label="Postal Code" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="telephone" component={TextField} label="Telephone" />
              </Col>
            </Row>
            </Box>
            <Box paddingBottom={2}>
            <Row>
              <Col sm={4}>
                <Field fullWidth size="small" name="cellphone1" component={TextField} label="Cellphone 1" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="cellphone2" component={TextField} label="Cellphone 2" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="street" component={TextField} label="Street" />
              </Col>
            </Row>
            </Box>
            <Box paddingBottom={2}>
            <Row>
              <Col sm={4}>
                <Field fullWidth size="small" name="town" component={TextField} label="Town" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="country" component={TextField} label="Country" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="email" component={TextField} label="Email" />
              </Col>
            </Row>
            </Box>
            <Box paddingBottom={2}>
            <Row>
              <Col sm={4}>
                <Field fullWidth size="small" name="website" component={TextField} label="Website" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="fax" component={TextField} label="Fax" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="pinNo" component={TextField} label="PIN No." />
              </Col>
            </Row>
            </Box>
            <Box paddingBottom={2}>
            <Row>
              <Col sm={8}>
                <Field fullWidth size="small" name="physicalAddress" component={TextField} label="Physical Address" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="nssfNo" component={TextField} label="NSSF No." />
              </Col>
            </Row>
            </Box>
            <Box paddingBottom={2}>
            <Row>
              <Col sm={8}>
                <Field fullWidth size="small" name="motto" component={TextField} label="Motto" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="nhifNo" component={TextField} label="NHIF No." />
              </Col>
            </Row>
            </Box>
            <Box paddingBottom={2}>
            <Row>
              <Col sm={4}>
                <Field fullWidth size="small" name="mission" component={TextField} label="Mission" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="vision" component={TextField} label="Vision" />
              </Col>
              <Col sm={4}>
                <Field fullWidth size="small" name="values" component={TextField} label="Values" />
              </Col>
            </Row>
            </Box>
          <Box paddingBottom={2}>
            <Field name="millionaire" type="checkbox" component={CheckboxWithLabel} Label={{ label: 'I am a millionaire' }} />
          </Box>
        </FormikStep>
        <FormikStep
          label="Personal Data"
          validationSchema={object({
            money: mixed().when('millionaire', {
              is: true,
              then: number().required().min(1_000_000, 'Because you said you are a millionaire you need to have 1 million'),
              otherwise: number().required()
            })
          })}
        >
          <Box paddingBottom={2}>
            <Row>
              <Col sm={3}>
                <Field fullWidth size="small" name="firstName" component={TextField} label="First Name" />
              </Col>
              <Col sm={3}>
                <Field fullWidth size="small" name="middleName" component={TextField} label="Middle Name" />
              </Col>
              <Col sm={3}>
                <Field fullWidth size="small" name="lastName" component={TextField} label="Last Name" />
              </Col>
              <Col sm={3}>
                <Field fullWidth size="small" name="jobStatus" component={TextField} label="Job Status" />
              </Col>
            </Row>
          </Box>
          <Box paddingBottom={2}>
            <Row>
              <Col sm={6}>
                <Field fullWidth size="small" name="fullNames" component={TextField} label="Full Names" />
              </Col>
              <Col sm={6}>
                <Field fullWidth size="small" name="fullNames" component={TextField} label="Full Names" />
              </Col>
            </Row>
          </Box>
          <Box paddingBottom={2}>
            <Field fullWidth name="money" type="number" component={TextField} label="All the money I have" />
          </Box>
        </FormikStep>
        <FormikStep label="Summary">
          <Box paddingBottom={2}>
            <Field fullWidth name="description" component={Number} label="Description" />
          </Box>
        </FormikStep>
      </FormikStepper>
    </CardContent>
  );
};

export function FormikStep({ children }) {
  return <>{children}</>;
}

export function FormikStepper({ children, ...props }) {
  const childrenArray = React.Children.toArray(children);
  const [step, setStep] = useState(0);
  const currentChild = childrenArray[step];
  const [completed, setCompleted] = useState(false);

  function isLastStep() {
    return step === childrenArray.length - 1;
  }

  return (
    <Formik
      {...props}
      validationSchema={currentChild.props.validationSchema}
      onSubmit={async (values, helpers) => {
        if (isLastStep()) {
          await props.onSubmit(values, helpers);
          setCompleted(true);
        } else {
          setStep((s) => s + 1);

          // the next line was not covered in the youtube video
          //
          // If you have multiple fields on the same step
          // we will see they show the validation error all at the same time after the first step!
          //
          // If you want to keep that behaviour, then, comment the next line :)
          // If you want the second/third/fourth/etc steps with the same behaviour
          //    as the first step regarding validation errors, then the next line is for you! =)
          //
          // In the example of the video, it doesn't make any difference, because we only
          //    have one field with validation in the second step :)
          helpers.setTouched({});
        }
      }}
    >
      {({ isSubmitting }) => (
        <Form autoComplete="off">
          <Stepper alternativeLabel activeStep={step}>
            {childrenArray.map((child, index) => (
              <Step key={child.props.label} completed={step > index || completed}>
                <StepLabel>{child.props.label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {currentChild}

          <Grid container spacing={2}>
            {step > 0 ? (
              <Grid item>
                <Button disabled={isSubmitting} variant="contained" color="primary" onClick={() => setStep((s) => s - 1)}>
                  Back
                </Button>
              </Grid>
            ) : null}
            <Grid item>
              <Button
                startIcon={isSubmitting ? <CircularProgress size="1rem" /> : null}
                disabled={isSubmitting}
                variant="contained"
                color="primary"
                type="submit"
              >
                {isSubmitting ? 'Submitting' : isLastStep() ? 'Submit' : 'Next'}
              </Button>
            </Grid>
          </Grid>
        </Form>
      )}
    </Formik>
  );
}
export default Home;
