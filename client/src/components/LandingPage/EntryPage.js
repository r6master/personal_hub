import React, { useState } from 'react';
import BaseFrame from '../Common/Modal/BaseFrame';
import TermsOfService from '../TermsOfService/TermsOfService';
import ZinnoSpace from '../Common/Icon/ZinnoSpace'
import { Link } from 'react-router-dom';
import './Style/EntryPage.css';

function EntryPage(props) {
    const [isTermsModalVisible, setIsTermsModalVisible] = useState(false);

    const handleModalOpen = () => {
        setIsTermsModalVisible(true);
    };

    const handleModalClose = () => {
        setIsTermsModalVisible(false);
    };

    const SignInTop = (
        <div className="EntryTop H8">
            <span>Are you new to zinnoSPACE?</span>
            <Link to="/signup" underline="hover">
                Sign Up
            </Link>
        </div>
    );

    const SignUpTop = (
        <div className="EntryTop H8">
            <span>Already have an account?</span>
            <Link to="/" underline="hover">
                Sign In
            </Link>
        </div>
    );

    return (
        <div className="EntryPageContainer">
            <div className="ImgContainer">
                <div className="ZinnoverseIcon">
                    <ZinnoSpace />
                </div>
                <img className="Img" alt="front" src={props.imgSrc} />
            </div>
            <div className="EntryRight">
                {props.isSignIn ? SignInTop : SignUpTop}

                <div className="LandingFormContainer">
                    <div className="LandingForm">
                        {props.children}
                        <div className="Footer">
                            <span className="TermsButton" onClick={handleModalOpen}>
                                Terms of use
                            </span>
                            <BaseFrame
                                title="Terms of Use"
                                contents={<TermsOfService closeModal={handleModalClose} />}
                                isOpen={isTermsModalVisible}
                                height={'60%'}
                                onClick={handleModalClose}
                            />
                            <div className="CompanyLogo">
                                <img src="/icon/zinnotech_logo.svg" alt="company_logo" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default EntryPage;
