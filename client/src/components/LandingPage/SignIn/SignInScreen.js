import React from 'react';
import { Divider, Stack, Typography } from '@mui/material';
import SignInForm from './SignInForm';
import { Link } from 'react-router-dom';
import EntryPage from '../EntryPage';
import '../Style/SignIn.css';

function SignInScreen(props) {
    return (
        <>
            <EntryPage imgSrc={props.imgSrc} isSignIn={true}>
                <div className="Header">
                    <span className="H2">Sign in to zinnoVERSE!</span>
                    <span className="H8" style={{ width: '237px', color: '#8692A6' }}>
                        Empowering Field Workforce with zinnoVERSE
                    </span>
                    <Divider sx={{ margin: '1.118rem 0' }} />
                </div>
                <SignInForm />
            </EntryPage>
        </>
    );
}

export default SignInScreen;
