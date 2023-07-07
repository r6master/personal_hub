import * as React from 'react';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { Button, FormControlLabel, FormGroup, Checkbox } from '@mui/material';
import BaseFrame from '../../Common/Modal/BaseFrameV2';
import { checkTokenExpire } from '../../../utils/auth';
import { updateUser } from '../../../actions';

const UserRoleModal = props => {
    const { isOpen, onClose, user, companyId, onConfirm } = props;
    const dispatch = useDispatch();
    const [roles, setRoles] = React.useState([]);
    const [currentRole, setCurrentRole] = React.useState({ id: null, name: null });

    React.useEffect(async () => {
        const request = await axios.get(
            `/api/company_roles?company_id=${companyId}`,
            await checkTokenExpire(),
        );
        const { is_success, company_roles } = request.data;
        if (is_success) {
            const role = company_roles.find(element => element.name === user.role_name)
            setCurrentRole(role);
            setRoles(company_roles);
        }

    }, [user]);


    const handleRoleType = (e) => {
        if (e.target.checked) {
            setCurrentRole(JSON.parse(e.target.value));
        }
    };

    const handleConfirmClick = async () => {
        const request = await axios.put(
            '/api/user_role',
            { id: user.id, role_id: currentRole.id, role_name: currentRole.name },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            dispatch(updateUser({ ...user, role_name: currentRole.name }));
            onConfirm(`Successfully changed ${user.first_name} ${user.last_name}'s role`, 'success');
        } else {
            onConfirm('User role could not be changed', 'error');
        }
        onClose();
    };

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
                                        id={role.id}
                                        name={role.name}
                                        value={JSON.stringify(role)}
                                        onChange={handleRoleType}
                                        checked={currentRole?.id === role?.id ? true : false}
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
    );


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
    );
};

export default UserRoleModal;
