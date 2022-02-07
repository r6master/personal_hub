import { Link, Stack } from '@mui/material';
import React from 'react';

import './Style/EntryPage.css';
import SignInScreen from './SignIn/SignInScreen';

function EntryPage(props) {
    return (
        <div className="EntryPageContainer">
            <img className="Img" src={props.imgSrc} />
            <div className="Contents">
                <Stack width={'50%'} gap={'1.5rem'} alignItems="center">
                    <div>
                        <span>Are you new to zinnoVERSE?</span>
                        <Link underline="hover">Sign Up</Link>
                    </div>
                    {props.children}
                    <div className="Footer">
                        <Link underline="hover">Terms of use</Link>
                        <img src="/icon/zinnotech_logo.svg" alt="company_logo" />
                    </div>
                </Stack>
            </div>
        </div>
    );
}

export default EntryPage;

// {/* <div className="SignInContents">
// <Stack width={'50%'} alignItems="center">
//     <div>
//         <span>Are you new to zinnoVERSE?</span>
//         <Link underline="hover">Sign Up</Link>
//     </div>
//     <div className="Header">
//         <Typography variant="h4">Sign in to ZinnoVERSE!</Typography>
//         <Typography>Empowering Field Workforcewith ZinnoVERSE</Typography>
//         {/* <div className="HeaderTitle">Sign in</div> */}
//         {/* <div className="HeaderDescription"></div> */}
//     </div>
//     <SignInForm />
//     <div className="SignInFooter">
//         <Link underline="hover">Terms of use</Link>
//         <img src="/icon/zinnotech_logo.svg" alt="company_logo" />
//     </div>
// </Stack>
// </div> */}
