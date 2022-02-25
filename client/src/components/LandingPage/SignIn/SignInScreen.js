import React from 'react';
import { Divider, Stack, Typography } from '@mui/material';
import SignInForm from './SignInForm';
import { Link } from 'react-router-dom';
import EntryPage from '../EntryPage';
import '../Style/SignIn.css';

function SignInScreen(props) {
    return (
        <EntryPage imgSrc={props.imgSrc}>
            <div className="EntryTop">
                <span>Are you new to zinnoVERSE?</span>
                <Link to="/signup" underline="hover">
                    Sign Up
                </Link>
            </div>
            <div className="Header">
                <Typography variant="h4" sx={{ marginBottom: '.7rem' }}>
                    Sign in to zinnoVERSE!
                </Typography>
                <Typography width={'237px'} marginBottom={'1rem'} fontSize={'1.1rem'}>
                    Empowering Field Workforce with zinnoVERSE
                </Typography>
                <Divider />
            </div>
            <SignInForm />
        </EntryPage>
    );
}

export default SignInScreen;
