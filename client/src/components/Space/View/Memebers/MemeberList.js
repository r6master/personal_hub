import * as React from 'react';
import BaseFrameButton from '../../../Common/Button/BaseFrame';
import UserPlus from '../../../Common/Icon/UserPlus';
import * as ColorTypes from '../../../Common/Style/ColorType';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { useSelector } from 'react-redux';

const MemberList = props => {
    const { onClick } = props;
    const attendees = useSelector(state => state.space.users.attendees);

    const renderAvatar = () => {
        const result = [];
        for(let key of Object.keys(attendees)){
            let tempAvatar = null;
            tempAvatar = <UserAvatar user={{
                first_name: attendees[key].info.firstName,
                last_name: attendees[key].info.lastName,
                profile_url: attendees[key].info.profileUrl,
            }} />;

            tempAvatar = (
                <div className="Avatar" key={key}>
                    {tempAvatar}
                    <label>{`${attendees[key].info.firstName}`}</label>
                    <label>{`${attendees[key].info.lastName}`}</label>
                </div>
            );

            result.push(tempAvatar);

        }
        return result;
    };

    return (
        <div className="MemberLayout">
            <div className="MemberContents">{renderAvatar()}</div>
            <div className="MemberFooter">
                <BaseFrameButton
                    onClick={onClick}
                    icon={<UserPlus size={15} color={ColorTypes.MAINBLUE} />}
                    isOutlined={true}
                    isLoading={false}
                    width="10.375rem"
                    height="2rem"
                    baseColor={ColorTypes.MAINBLUE}
                    title="Invite User"
                />
            </div>
        </div>
    );
};

export default MemberList;
