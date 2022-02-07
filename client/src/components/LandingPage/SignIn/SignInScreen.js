import React from 'react';
import { Link, Stack, Typography } from '@mui/material';
import SignInForm from './SignInForm';

function SignInScreen(props) {
    console.log(props.hi);
    return (
        <>
            <div className="Header">
                <Typography variant="h4">Sign in to ZinnoVERSE!</Typography>
                <Typography>Empowering Field Workforcewith ZinnoVERSE</Typography>
            </div>
            <SignInForm />
        </>
    );
}

export default SignInScreen;
