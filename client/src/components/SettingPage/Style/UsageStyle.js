import { styled } from '@mui/material/styles';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

export const BorderLinearRedProgress = styled(LinearProgress)(({ theme }) => ({
    height: 6,
    borderRadius: 99,
    [`&.${linearProgressClasses.colorPrimary}`]: {
        backgroundColor: theme.palette.grey[theme.palette.mode === 'light' ? 200 : 800],
    },
    [`& .${linearProgressClasses.bar}`]: {
        borderRadius: 99,
        backgroundColor: theme.palette.mode === 'light' ? '#FF6565' : '#308fe8',
    },
}));

export const BorderLinearBlueProgress = styled(LinearProgress)(({ theme }) => ({
    height: 6,
    borderRadius: 99,
    [`&.${linearProgressClasses.colorPrimary}`]: {
        backgroundColor: theme.palette.grey[theme.palette.mode === 'light' ? 200 : 800],
    },
    [`& .${linearProgressClasses.bar}`]: {
        borderRadius: 99,
        backgroundColor: theme.palette.mode === 'light' ? '#3E7BFA' : '#308fe8',
    },
}));