import * as React from 'react';
import { Button, FormControlLabel, FormGroup, Checkbox} from '@mui/material';
import BaseFrame from '../../Common/Modal/BaseFrameV2';

const UserRoleModal = props => {
    const {isOpen, onClose, user, companyId} = props;
    const [roles, setRoles] = React.useState([]);
    const [currentRole, setCurrentRole] = React.useState([]);

    const handleRoleType = (e) => {
        if (e.target.checked) {
            setCurrentRole([...currentRole, e.target.value]);
        } else {
            setCurrentRole(currentRole.filter((r) => r !== e.target.value));
        }
    };

    React.useEffect(async () => {
        // companyId 로 role 목록 가져오기 (현재는 임시 데이터)
        const companyRoles = Array.from({length:10}, (v, i) => {return {id: i, name: `em${i}`}});
        setRoles(companyRoles);
    }, [companyId]);

    // 초기 해당 유저 현재 role 세팅 (현재는 임시 데이터)
    React.useEffect(async () => {
        // setCurrentRole(user.role)
        setCurrentRole(['em1']);
    },[user])

    const handleConfirmClick = () => {
        // update user role 로직
        onClose();
    }

    const renderContents = (
        <div className="UserRoleModal">
            <div className="UserNameArea">
                <label>User </label>
                <div className="UserName">{user.first_name} {user.last_name}</div>
            </div>
            <div className="UserRole">
                <div>Role</div>
                {roles &&
                    <FormGroup className="UserRoleLabel">
                        {roles.map(role => (
                            <FormControlLabel
                                key={role.id}
                                control={
                                    <Checkbox
                                    value={role.name}
                                    onChange={handleRoleType}
                                    checked={currentRole.includes(role.name) ? true : false}
                                    />
                                }
                                label={role.name}
                            />
                            ))
                        }
                    </FormGroup>
                }
            </div>
        </div>
    );

    const renderActions = (
        <div className='UserRoleModalConfirm'>
            <Button
                variant='text'
                onClick={handleConfirmClick}
            >
                Confirm
            </Button>
        </div>
            
    )


    return (
        <BaseFrame
            title="User Role"
            contents={renderContents}
            isOpen={isOpen}
            isClose={true}
            onClick={onClose}
            width="36.25rem"
            action={renderActions}
            isDisabled={true}
        />
    )
}

export default UserRoleModal;
