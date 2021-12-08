
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';
import { styled } from "@mui/system";

export const linearProgressRed = {
    "background-color": "fefefe",
    
}

export const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 20,
  borderRadius: 5,
  // border: "1px solid black",
  width: "65%",
  [`&.${linearProgressClasses.colorPrimary}`]: {
    backgroundColor: theme.palette.grey,
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 5,
  //   backgroundColor: theme.palette.mode === 'light' ? '#1a90ff' : '#308fe8',
    backgroundColor: '#1a90ff' 
    
  },
}));

export const BorderLinearProgressRed = styled(LinearProgress)(({ theme }) => ({
    height: 20,
    borderRadius: 5,
    width: "65%",
    [`&.${linearProgressClasses.colorPrimary}`]: {
      backgroundColor: theme.palette.grey,
    },
    [`& .${linearProgressClasses.bar}`]: {
      borderRadius: 5,
      backgroundColor: '#ff4242' 
      
    },
  }));

  export const UsageLabel = {
    // 'width': "5%"
    'width': "6em"
  }

  export const UsagePercent = {
    // 'width': '2em;',
    'margin-left': '.5rem',
    'font-size': '.9rem'
  }

  export const StatInfo = {
    
    'margin-left': "1em"
  }

  // export const UsageDatePicker = {
  //   "& fieldset": {
  //     border: "solid 2px #0070D8"
  //   },
  // }