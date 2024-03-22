import * as React from 'react';
import '../../Style/Space.css';
import { useSelector } from 'react-redux';
import UserAvatar from '../../../Common/Info/UserAvatar';

const ContentOpenRequest = props => {
    const { onDoubleClick, onClick, selectUser } = props;

    const spaceAttendees = useSelector(state => state.space.attendees);

    React.useEffect(() => {
        return () => {
            onClick(null);
        };
    }, []);

    const renderUserBox = (user, isClick) => {
        return (
            <div
                className={
                    selectUser && selectUser.info.id === user.info.id
                        ? 'UserBox FrameActivate'
                        : 'UserBox'
                }
                onClick={
                    isClick
                        ? () => {
                              if (selectUser) {
                                  onClick(null);
                              } else {
                                  onClick(user);
                              }
                          }
                        : null
                }
                onDoubleClick={isClick ? () => onDoubleClick(user) : null}
            >
                <UserAvatar user={user} />
                <label className="Name Body1">{`${user.info.first_name} ${user.info.last_name}`}</label>
                <label className="Email Body1">{user.info.email}</label>
            </div>
        );
    };

    const renderUserBoxList = isZinnoVIEW => {
        let result = [];
        for (let key of Object.keys(spaceAttendees)) {
            if (isZinnoVIEW && spaceAttendees[key].module_name.includes('zinnoVIEW')) {
                result.push(renderUserBox(spaceAttendees[key], isZinnoVIEW));
            }

            if (!isZinnoVIEW && spaceAttendees[key].module_name.includes('zinnoVIEW')) {
                result.push(renderUserBox(spaceAttendees[key], isZinnoVIEW));
            }
        }
        return result;
    };

    return (
        <div className="SpaceOpenRequestLayout">
            <div className="UserLayout">
                <label className="Title Body2">Requestable User</label>
                <div className="UserList">{renderUserBoxList(true)}</div>
            </div>
            <div className="UserLayout">
                <label className="Title Body2">Non-requestable User</label>
                <div className="NonRequestable UserList">{renderUserBoxList(false)}</div>
            </div>
        </div>
    );
};

export default ContentOpenRequest;
