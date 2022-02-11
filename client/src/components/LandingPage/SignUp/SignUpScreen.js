import { Typography } from '@mui/material';
import React from 'react';
import { Link } from 'react-router-dom';
import EntryPage from '../EntryPage';
import SignUpForm from './SignUpForm';
import '../Style/SignUp.css';

function SignUpScreen(props) {
    return (
        <EntryPage imgSrc={props.imgSrc}>
            <div className="EntryTop">
                <span>Already have an account?</span>
                <Link to="/" underline="hover">
                    Sign In
                </Link>
            </div>
            <div className="Header">
                <Typography variant="h4" sx={{ marginBottom: '.7rem' }}>
                    Register zinnoVERSE Account!
                </Typography>
            </div>
            <SignUpForm />
        </EntryPage>
    );
}

export default SignUpScreen;
