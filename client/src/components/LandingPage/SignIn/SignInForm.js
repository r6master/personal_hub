import { InputLabel, TextField } from '@material-ui/core';
import { Link } from '@mui/material';
import React from 'react';
import BaseFrame from '../../Common/Button/BaseFrame';
import * as ColorTypes from '../../Common/Style/ColorType';
import { LinkStyle } from '../Style/LandingStyle';

function SignInForm(props) {
    return (
        <form action="" className="LoginForm">
            {/* <TextField label="Email address" variant="outlined" required /> */}
            {/* <TextField label="Password" variant="outlined" required /> */}
            <div className="LoginInput">
                <label htmlFor="EmailAddress">Email address*</label>
                <input
                    className="LandingForm"
                    type="text"
                    id="EmailAddress"
                    placeholder="Enter email address"
                />
            </div>
            <div className="LoginInput">
                <label htmlFor="Password">Password*</label>
                <input
                    className="LandingForm"
                    type="text"
                    id="Password"
                    placeholder="Enter password"
                />
            </div>
            <span>
                <input type="checkbox" id="RememberUser" /> Remember me
            </span>
            <Link style={LinkStyle} underline="hover">
                Forgot password?
            </Link>
            <BaseFrame
                title="Sign in"
                loadingPosition="start"
                isLoading={false}
                colorType={ColorTypes.BLUE}
                width="100%"
            />
        </form>
    );
}

export default SignInForm;
