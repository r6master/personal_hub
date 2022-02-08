import { Stack } from '@mui/material';
import React from 'react';
import { Link } from 'react-router-dom';
import './Style/EntryPage.css';

function EntryPage(props) {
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
                <Stack width={'50%'} gap={'1.5rem'} alignItems="center">
                    {props.children}
                    <div className="Footer">
                        <Link to="/policy" underline="hover">
                            Terms of use
                        </Link>
                        <img src="/icon/zinnotech_logo.svg" alt="company_logo" />
                    </div>
                </Stack>
            </div>
        </div>
    );
}

export default EntryPage;
