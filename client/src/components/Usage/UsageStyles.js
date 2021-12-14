
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';
import { styled } from "@mui/system";

// export const linearProgressRed = {
//     "background-color": "fefefe",
    
// }

export const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 25,
  borderRadius: 5,
  width: "65%",
  
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 5,
    backgroundColor: '#1890ff' 
    
  },
}));

export const BorderLinearProgressRed = styled(LinearProgress)(({ theme }) => ({
    height: 25,
    borderRadius: 5,
    width: "65%",
    [`&.${linearProgressClasses.colorPrimary}`]: {
      backgroundColor: theme.palette.grey,
    },
    [`& .${linearProgressClasses.bar}`]: {
      borderRadius: 5,
      backgroundColor: '#ff4d4f' 
      
    },
  }));

  export const UsageLabel = {
    'width': "6em"
  }

  export const UsagePercent = {
    'marginLeft': '.5rem',
    'fontSize': '.9rem'
  }

  export const StatInfo = {
    
    'marginLeft': "1em"
  }

  export const UsageDatePicker = {
    "margin":'1em 0 2em 0'
  }