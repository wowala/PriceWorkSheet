import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import StepOne from '../../users/StepOne';
import StepTwo from '../../users/StepTwo';

const steps = ['Company Details', 'Personal Data', 'Summary'];
const initialState = {name: ''}

const HorizontalLinearStepper = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [data, setData] = useState(initialState)



  const handleNext = (newData) => {
    setData(prev => ({...prev, ...newData}))
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    
  };

  const handleBack = (newData) => {
    setData(prev => ({...prev, ...newData}))
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };


  const handleReset = () => {
    setActiveStep(0);
  };

  return (
    <Container>
    <Box sx={{ bgcolor: '#cfe8fc' }} style={{padding: "30px 30px 30px 30px", marginTop: "10px"}}>
      <Stepper activeStep={activeStep}>
        {steps.map((label, index) => {
          const stepProps = {};
          const labelProps = {};
          return (
            <Step key={label} {...stepProps}>
              <StepLabel {...labelProps}>{label}</StepLabel>
            </Step>
          );
        })}
      </Stepper>
      {activeStep === steps.length ? (
        <React.Fragment>
          <Typography sx={{ mt: 2, mb: 1 }}>
            All steps completed - you&apos;re finished
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
            <Box sx={{ flex: '1 1 auto' }} />
            <Button onClick={handleReset}>Reset</Button>
          </Box>
        </React.Fragment>
      ) : (
        <React.Fragment>
          {activeStep === 0 && <StepOne step={activeStep} next={handleNext} data={data}/>}
          {activeStep === 1 && <StepTwo step={activeStep} next={handleNext} prev={handleBack} data={data}/>}
          {/* <Typography sx={{ mt: 2, mb: 1 }}>Step {activeStep + 1}</Typography> */}
          <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
            <Button
              color="inherit"
              disabled={activeStep === 0}
              onClick={handleBack}
              sx={{ mr: 1 }}
            >
              Back
            </Button>
            <Box sx={{ flex: '1 1 auto' }} />

            <Button onClick={handleNext}>
              {activeStep === steps.length - 1 ? 'Finish' : 'Next'}
            </Button>
          </Box>
        </React.Fragment>
      )}
    </Box>
    </Container>
  );
}

export default HorizontalLinearStepper