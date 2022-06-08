import { Button } from '@mui/material';
import React from 'react';
import '../Style/Common.css';

import ButtonBaseFrame from '../Button/BaseFrame';
import ContentAccessModal from './ContentAccessModal';
import { useState } from 'react';
import { useEffect } from 'react';

const ContentAccess = props => {
    const { accessList } = props;

    // useEffect(()=>{

    // },[])

    const [isVisible, setIsVisible] = useState(false);

    const handleModalVisibility = () => {
        setIsVisible(!isVisible);
    };

    return (
        <>
            <div className="ContentAccess">
                <div className="ContentAccessTop">
                    <span className="H8">Additional Access</span>
                    {/* <Button variant="contained">Manage Access</Button> */}
                    <ButtonBaseFrame
                        title="Manage Access"
                        width={'150px'}
                        baseColor={'#1890FF'}
                        fontColor={'white'}
                        height={'35px'}
                        onClick={handleModalVisibility}
                    />
                </div>
            </div>
            <ContentAccessModal
                title={'Additional Access'}
                isVisible={isVisible}
                // accessList={accessList.length !== 0 ? accessList : null}
            />
        </>
    );
};

export default ContentAccess;
