import * as React from 'react';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import UserAvatar from '../../Common/ETC/UserAvatar';

const UserAvatarGroup = props => {
    const { users, size, maxCnt } = props;

    const [iconSize, setIconSize] = React.useState(32);
    const [limit, setLimit] = React.useState(5);

    React.useEffect(() => {
        setIconSize(size);
        setLimit(maxCnt);
    }, []);

    const renderAvatar = users => {
        let result = [];
        const tmp = users.slice(limit-1,);
        const userTitle = tmp.map((t,i)=> 
            <div key={i}>
                {`${t.first_name} ${t.last_name} \n`}
            </div>
        );

        for (let i = 0; i < users.length; i++) {
            if (i === (limit-1) && users.length > limit) {
                result.push(
                    <div key={users[i].id} style={{left: i * 32 }}>
                    <StyledToolTip title={userTitle} arrow>
                        <div className='CountAvatar'>
                            <label className='Text'>+{users.length-(limit-1)}</label>
                        </div>
                    </StyledToolTip>
                    </div>
                );
                return result;
            }
            result.push(
                <div style={{left: i * 32}} key={users[i].id}>
                    <UserAvatar user={users[i]} size={iconSize} />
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
