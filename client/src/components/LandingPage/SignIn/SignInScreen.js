import React from 'react';
import { Divider } from '@mui/material';
import SignInForm from './SignInForm';
import EntryPage from '../EntryPage';
import '../Style/SignIn.css';

function SignInScreen(props) {
    return (
        <>
            <EntryPage imgSrc={props.imgSrc} isSignIn={true}>
                <div className="Header">
                    <span className="H2">Sign in to zinnoVERSE!</span>
                    <span className="H8" style={{ width: '18.125rem', color: '#8692A6' }}>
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
