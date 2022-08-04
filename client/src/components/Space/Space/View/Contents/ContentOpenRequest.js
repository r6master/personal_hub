import * as React from 'react';
import '../../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import UserAvatar from '../../../../Common/ETC/UserAvatar';
import ImageIcon from '../../../../Common/Icon/Image';
import Model3DIcon from '../../../../Common/Icon/Model3D';
import PdfIcon from '../../../../Common/Icon/Pdf';
import { getLocalTime } from '../../../../../utils/getLocalTime';
import * as types from '../../type';
import VideoIcon from '../../../../Common/Icon/Video';
import DocumentIcon from '../../../../Common/Icon/Document';

const ContentOpenRequest = props => {
    const { content, onDoubleClick, onClick, selectUser } = props;
    const space = useSelector(state => state.spaces.space);

    React.useEffect(() => {
        return () => {
            onClick(null);
        };
    }, []);

    const renderUserBox = (user, isClick) => {
        return (
            <div
                className={
                    selectUser && selectUser.user_id === user.user_id ? 'UserBox FrameActivate' : 'UserBox'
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
                <label className="Name Body1">{`${user.first_name} ${user.last_name}`}</label>
                <label className="Email Body1">{user.email}</label>
            </div>
        );
    };

    return (
        <div className="SpaceOpenRequestLayout">
            <div className="UserLayout">
                <label className="Title Body2">Requestable User</label>
                <div className="UserList">
                    {space &&
                        space.users &&
                        space.users
                            .filter(element => element.module_name && element.module_name.includes('zinnoVIEW'))
                            .map(element => {
                                return renderUserBox(element, true);
                            })}
                </div>
            </div>
            <div className="UserLayout">
                <label className="Title Body2">Non-requestable User</label>
                <div className="NonRequestable UserList">
                    {space &&
                        space.users &&
                        space.users
                            .filter(element => element.module_name && !element.module_name.includes('zinnoVIEW'))
                            .map(element => {
                                return renderUserBox(element, false);
                            })}
                </div>
            </div>
        </div>
    );
};

export default ContentOpenRequest;
