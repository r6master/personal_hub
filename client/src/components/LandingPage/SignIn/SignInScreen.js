import React from 'react';
import { Divider, Stack, Typography } from '@mui/material';
import SignInForm from './SignInForm';
import { Link } from 'react-router-dom';
import EntryPage from '../EntryPage';
import '../Style/SignIn.css';

function SignInScreen(props) {
    return (
        <>
            {/* <div className="EntryTop H8">
                <span>Are you new to zinnoVERSE?</span>
                <Link to="/signup" underline="hover">
                    Sign Up
                </Link>
            </div> */}
            <EntryPage imgSrc={props.imgSrc} isSignIn={true}>
                <div className="Header">
                    <span className="H2">Sign in to zinnoVERSE!</span>
                    <span className="H8" style={{ width: '237px', color: '#8692A6' }}>
                        Empowering Field Workforce with zinnoVERSE
                    </span>
                    {/* <Typography width={'237px'} marginBottom={'1rem'} fontSize={'1.125rem'}>
                    Empowering Field Workforce with zinnoVERSE
                </Typography> */}
                    <Divider sx={{ margin: '1.118rem 0' }} />
                </div>
                <SignInForm />
            </EntryPage>
        </>
    );
}

export default SignInScreen;
