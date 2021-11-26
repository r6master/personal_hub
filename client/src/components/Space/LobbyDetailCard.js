import * as React from 'react';
import { Card, CardHeader, Typography, CardContent, FormControl, InputLabel, InputBase } from '@mui/material';
import styles from './Space.module.css';
import { DetailCardHeaderTypographyProps } from './MUIStyle';
import { alpha, styled } from '@mui/material/styles';

const BootstrapInput = styled(InputBase)(({ theme }) => ({
    'label + &': {
      marginTop: theme.spacing(3),
    },
    '& .MuiInputBase-input': {
      borderRadius: 4,
      position: 'relative',
      backgroundColor: theme.palette.mode === 'light' ? '#fcfcfb' : '#2b2b2b',
      border: '1px solid #ced4da',
      fontSize: 16,
      width: 'auto',
      padding: '10px 12px',
      transition: theme.transitions.create([
        'border-color',
        'background-color',
        'box-shadow',
      ]),
      // Use the system font instead of the default Roboto font.
      fontFamily: [
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'sans-serif',
        '"Apple Color Emoji"',
        '"Segoe UI Emoji"',
        '"Segoe UI Symbol"',
      ].join(','),
      '&:focus': {
        boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
        borderColor: theme.palette.primary.main,
      },
    },
  }));

export default function RecipeReviewCard() {
    const ariaLabel = { 'aria-label': 'description' };
    return (
        <Card className={styles.DetailCard}>
            <CardHeader
                className={styles.DetailCardHeader}
                titleTypographyProps={DetailCardHeaderTypographyProps}
                title="Detail"
            />
            <CardContent>
                <FormControl variant="standard">
                    <InputLabel shrink htmlFor="bootstrap-input">
                        Title
                    </InputLabel>
                    <BootstrapInput defaultValue="react-bootstrap" id="bootstrap-input" />
                </FormControl>
                <FormControl variant="standard">
                    <InputLabel shrink htmlFor="bootstrap-input">
                        Password required
                    </InputLabel>
                    <BootstrapInput defaultValue="react-bootstrap" id="bootstrap-input" />
                </FormControl>
                <FormControl variant="standard">
                    <InputLabel shrink htmlFor="bootstrap-input">
                        Owner
                    </InputLabel>
                    <BootstrapInput defaultValue="react-bootstrap" id="bootstrap-input" />
                </FormControl>
                <FormControl variant="standard">
                    <InputLabel shrink htmlFor="bootstrap-input">
                        Created
                    </InputLabel>
                    <BootstrapInput defaultValue="react-bootstrap" id="bootstrap-input" />
                </FormControl>
                <FormControl variant="standard">
                    <InputLabel shrink htmlFor="bootstrap-input">
                        User
                    </InputLabel>
                    <BootstrapInput defaultValue="react-bootstrap" id="bootstrap-input" />
                </FormControl>
                <FormControl variant="standard">
                    <InputLabel shrink htmlFor="bootstrap-input">
                        Contents
                    </InputLabel>
                    <BootstrapInput defaultValue="react-bootstrap" id="bootstrap-input" />
                </FormControl>
                <FormControl variant="standard">
                    <InputLabel shrink htmlFor="bootstrap-input">
                        Contents Address
                    </InputLabel>
                    <BootstrapInput defaultValue="react-bootstrap" id="bootstrap-input" />
                </FormControl>
            </CardContent>
        </Card>
    );
}
