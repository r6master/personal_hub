import * as types from '../types';
import * as React from 'react';
import '../Style/SubContentFrame.css';
import SignIn from './SignIn';
import SignUp from './SignUp';
import FindPassword from './FindPassword';
import styles from '../Style/SubContentFrame.module.css'

import useDisplay from '../../../utils/CustomHooks/useDisplay';

const SubContentFrame = props => {
    const { status, onChangePage } = props;
    const {display} = useDisplay()

    const handleChangePage=(prop)=>{
        onChangePage(prop)();
    }

    return (
        <div className={`SubContentFrame ${styles[`SubContentFrame-${display}`]}`}>
            <label className="Headline Title">{status}</label>
            {status === types.PAGE_TYPE.signIn && <SignIn onChangePage={handleChangePage}/>}
            {status === types.PAGE_TYPE.signUp && <SignUp onChangePage={handleChangePage}/>}
            {status === types.PAGE_TYPE.findPassword && <FindPassword onChangePage={handleChangePage}/>}
        </div>
    );
};

export default SubContentFrame;
