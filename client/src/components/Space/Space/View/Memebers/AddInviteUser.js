import * as React from 'react';
import CrossButton from '../../../../Common/Button/Cross';
import * as ColorTypes from '../../../../Common/Style/ColorType';

const AddInviteUser = props => {
    const { user, onClick, isCompany } = props;

    return (
        <div className={isCompany ? 'AddInviteUserCompanyContainer' : 'AddInviteUserContainer'}>
            <label className="Email">{`${user.first_name} ${user.last_name}`}</label>
            <CrossButton color={isCompany ? ColorTypes.CLOSE_GRAY : ColorTypes.WHITE} size={5} onClick={()=>onClick(user)} />
        </div>
    );
};

export default AddInviteUser;
