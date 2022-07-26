import * as types from '../types';
import * as React from 'react';
import '../Style/SubContentFrame.css';
import SignIn from './SignIn';
import SignUp from './SignUp';
import FindPassword from './FindPassword';

const SubContentFrame = props => {
    const { status, onChangePage } = props;
    return (
        <div className="SubContentFrame">
            <label className="Headline Title">{status}</label>
            {status === types.PAGE_TYPE.signIn && <SignIn onChangePage={onChangePage} />}
            {status === types.PAGE_TYPE.signUp && <SignUp />}
            {status === types.PAGE_TYPE.findPassword && <FindPassword onChangePage={onChangePage}/>}
        </div>
    );
};

export default SubContentFrame;
