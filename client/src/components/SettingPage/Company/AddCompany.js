import * as React from 'react';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import InfoCircleIcon from '../../Common/Icon/InfoCircle';

const AddCompany = props => {
    const { isOpen } = props;

    React.useEffect(()=>{
        
    },[])

    return (
        <>
            <BaseFrameModal
                icon={null}
                title="Add Company"
                contents={null}
                isOpen={isOpen}
                width="36.25rem"
                height="36.875rem"
            />
        </>
    );
};

export default AddCompany;
