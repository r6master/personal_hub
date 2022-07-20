import * as React from 'react';
import './Style/Start.css';
import ZinnoSpace from '../Common/Icon/ZinnoSpace';

const Start = () => {
    return (
        <div className="StartLayout">
            <div className="SideLayout">
                <div className="LogoFrame">
                    <ZinnoSpace />
                </div>
            </div>
            <div className="MainLayout">
                <label className="MainLabel">Welcome to zinnoSPACE</label>
                <label className="SubLabel">
                    zinnoSPACE connects people with interactive content <br /> and captures
                    knowledge at anytime anywhere.
                </label>
                <img src='/icon/EntryPage.svg'></img>
                <button className='Headline'>Sign In</button>
                <button className='Headline'>Sign Up With Email</button>
            </div>
            <div className="SideLayout"></div>
        </div>
    );
};

export default Start;
