import * as types from '../types';
import * as React from 'react';
import '../Style/SubContentFrame.css';
import SignIn from './SignIn';
import SignUp from './SignUp';
import FindPassword from './FindPassword';

const SubContentFrame = props => {
    const { status, onChangePage } = props;
    const handlChangePage=(prop)=>{
        onChangePage(prop)();
    }

    console.log(props)
    return (
        <div className="SubContentFrame">
            <label className="Headline Title">{status}</label>
            {status === types.PAGE_TYPE.signIn && <SignIn onChangePage={handlChangePage}/>}
            {status === types.PAGE_TYPE.signUp && <SignUp onChangePage={handlChangePage}/>}
            {status === types.PAGE_TYPE.findPassword && <FindPassword onChangePage={handlChangePage}/>}
        </div>
    );
};

export default SubContentFrame;
