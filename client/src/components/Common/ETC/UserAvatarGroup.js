import * as React from 'react';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import UserAvatar from '../../Common/ETC/UserAvatar';

const UserAvatarGroup = props => {
    const { users, size, maxCnt } = props;

    const [iconSize, setIconSize] = React.useState(32);

    React.useEffect(() => {
        setIconSize(size);
    }, []);

    const renderAvatar = users => {
        let result = [];
        const tmp = users.slice(maxCnt-1,);
        const userTitle = tmp.map(t => (<div key={t.id}>{t.first_name} {t.last_name}  <br /></div>))

        for (let i = 0; i < users.length; i++) {
            if (i === (maxCnt-1) && users.length > maxCnt) {
                result.push(
                    <StyledToolTip title={userTitle} arrow>
                        <div style={{left: i * 32 }}>
                            <div className='CountAvatar'>
                                <label className='Text'>+{users.length-(maxCnt-1)}</label>
                            </div>
                            <UserAvatar key={users[i].id} user={users[i]} size={iconSize}/>
                        </div>
                    </StyledToolTip>
                );
                return result;
            }
            result.push(
                <div style={{left: i * 32}}>
                    <UserAvatar key={users[i].id} user={users[i]} size={iconSize} />
                </div>,
            );
        }
        return result;
    };

    return (
        <div className="UserAvatarGroup">
            {renderAvatar(users)}
        </div>
    );
};

export default UserAvatarGroup;
