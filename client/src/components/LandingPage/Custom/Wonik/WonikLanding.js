import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as types from '../../types';
import './css/WonikLanding.css';
import Logo from './image/Wonikipslog.svg'
import MainImage from './image/MainImage.svg'
import { useHistory } from 'react-router';
import MessageBox from '../../../Common/Modal/MessageBox';
import { CheckStorageAllowance } from '../../../../utils/auth';

function WonikLanding(props) {

  const history = useHistory();
  const [isWarningOpen, setIsWarningOpen] = React.useState(false);

  const handleChangePage = prop => event => {
    switch (prop) {
        case 'Sign Up':
            history.push(`/signup`);
            break;
        case 'Sign In':
            let check = CheckStorageAllowance();
            if (check) {
                setIsWarningOpen(false);
                history.push(`/signin`);
            } else {
                setIsWarningOpen(true);
            }
            break;
        case 'Find Password':
            history.push(`/findpassword`);
            break;

        default:
            history.push('/');
            break;
    }
};

  return (
    <div className="WonikLanding">
      <div className="Header">
        <img src={Logo} />
      </div>
      <div className="Container">
        <label className="Headings_H1 Title">Weconnect</label>
        <img src={MainImage} />
        <div className='ButtonContainer'>
          <button className='SingIn Label_L1' onClick={handleChangePage(types.PAGE_TYPE.signIn)}>Sign In</button>
          <button className='SingUp Label_L1' onClick={handleChangePage(types.PAGE_TYPE.signUp)}>Sign Up With Email</button>
        </div>
      </div>
      <MessageBox
        title="Access Denied"
        description="Unable to access cookies. Please, allow cookies from browser settings to continue."
        isOpen={isWarningOpen}
        onClick={() => {
            setIsWarningOpen(false);
        }}
    />
    </div>
  );
}

export default WonikLanding;
