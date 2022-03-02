import { Stack } from '@mui/material';
import React, { useState } from 'react';
import BaseFrame from '../Common/Modal/BaseFrame';
import TermsOfService from '../TermsOfService/TermsOfService';
import { EntryStackStyle } from './Style/LandingStyle';
import './Style/EntryPage.css';

function EntryPage(props) {
    const [isTermsModalVisible, setIsTermsModalVisible] = useState(false);

    const handleModalOpen = () => {
        setIsTermsModalVisible(true);
    };

    const handleModalClose = () => {
        setIsTermsModalVisible(false);
    };

    return (
        <div className="EntryPageContainer">
            <div className="ImgContainer">
                <div className="ZinnoverseIcon">
                    <img src="/icon/Light.svg" alt="z-verse-icon" />
                    <img src="/icon/ZINNO_VERSE.svg" alt="ZINNO_VERSE" />
                </div>
                <img className="Img" src={props.imgSrc} />
            </div>
            <div className="Contents">
                <Stack style={EntryStackStyle}>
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
                </Stack>
            </div>
        </div>
    );
}

export default EntryPage;
