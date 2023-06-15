import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as types from '../../types';
import './css/WonikLanding.css';
import Logo from './image/Wonikipslog.svg'
import MainImage from './image/MainImage.svg'
import { useHistory } from 'react-router';

function WonikLanding(props) {

  const history = useHistory();

  const handleChangePage = prop => event => {
    switch (prop) {
        case 'Sign Up':
            history.push(`/signup`);
            break;
        case 'Sign In':
            history.push(`/signin`);
            break;
        case 'Find Password':
            history.push(`/findpassword`);
            break;

        default:
            history.push('/');
            break;
    }
};

  const handleSubmitSingIn = () => {
    window.location.href = `/signin`;
  };

  const handleSubmitSingUp = () => {
    window.location.href = `/signup`;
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
          <button className='SingIn Label_L1' onClick={handleChangePage(types.PAGE_TYPE.signIn)}>Sing In</button>
          <button className='SingUp Label_L1' onClick={handleChangePage(types.PAGE_TYPE.signUp)}>Sign Up With Email</button>
        </div>
      </div>
    </div>
  );
}

export default WonikLanding;
