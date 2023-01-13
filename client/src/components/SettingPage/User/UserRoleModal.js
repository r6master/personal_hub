import * as React from 'react';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { Button, FormControlLabel, FormGroup, Checkbox} from '@mui/material';
import BaseFrame from '../../Common/Modal/BaseFrameV2';
import { checkTokenExpire } from '../../../utils/auth';
import { updateUser } from '../../../actions';
import * as types from '../../../actions/types';

const UserRoleModal = props => {
    const {isOpen, onClose, user, companyId, onConfirm} = props;
    const dispatch = useDispatch();
    const [roles, setRoles] = React.useState([]);
    const [currentRole, setCurrentRole] = React.useState('');

    React.useEffect(async () => {
        const request = await axios.get(
            `/api/company_roles?company_id=${companyId}`,
            await checkTokenExpire(),
        );
        const { is_success, message, company_roles } = request.data;
        if (is_success) {
            dispatch({
                type: types.FETCH_COMPANY_ROLES_SUCCESS,
                payload: company_roles,
            });
        } else {
            dispatch({ type: types.FETCH_COMPANY_ROLES_FAIL, payload: message });
        }
        setRoles(company_roles);
    }, [companyId]);

    React.useEffect(async () => {
        setCurrentRole(user.role_name);
    },[user]);


    const handleRoleType = (e) => {
        if (e.target.checked) {
            setCurrentRole(e.target.value);
        }
    };

    const handleConfirmClick = async () => {
        const role = roles.filter((role) => role.name === currentRole)[0];
        const request = await axios.put(
            '/api/user_role',
            { id: user.id, role_id: role.id, role_name: currentRole},
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            dispatch(updateUser({...user, role_name : currentRole}));
            onConfirm( `Successfully changed ${user.first_name} ${user.last_name}'s role`, 'success');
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
                                        key={role.id}
                                        value={role.name}
                                        onChange={handleRoleType}
                                        checked={currentRole === role.name ? true : false}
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
