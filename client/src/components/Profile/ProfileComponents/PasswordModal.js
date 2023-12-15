import React from 'react';
import BaseModalFrame from '../../Common/Modal/BaseModalFrame';
import styles from '../Profile.module.css'
import { Button, FormHelperText } from '@mui/material';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';

const btnStyle = {
    borderRadius: '16px',
    padding: '12px 16px',
    textTransform: 'none',
    boxShadow: 'none',
};

function PasswordModal({isModalOpen, onClose, setNotification}) {
    const [currentPassword, setCurrentPassword] = React.useState('');
    const [newPassword, setNewPassword] = React.useState('');
    const [confirmPassword, setConfirmPassword] = React.useState('');
    const [passwordError, setPasswordError] = React.useState('');
    const handlePasswordChange = (e, type) => {
        let value = e.target.value;
        switch (type) {
            case 'current':
                setCurrentPassword(value);
                return;
            case 'new':
                setNewPassword(value);
                return;
            case 'confirm':
                setConfirmPassword(value);
                return;
            default:
                return; 
        }
    };

    const printPasswordError = () => {
        if(!currentPassword || !newPassword || !confirmPassword){
            setPasswordError('All fields are required')
            return true
        }else if(newPassword !== confirmPassword){
            setPasswordError('The password confirmation does not match')
            return true
        }else if(newPassword.length < 6 ||confirmPassword.length < 6){
            setPasswordError('Password must be at least 6 characters')
            return true
        }

        return false
    }

    const handleUpdatePassword = async() => {
      const isPasswordError = printPasswordError()

      if(isPasswordError)return
        if (currentPassword) {
            const request = await axios.put(
                '/api/update_password',
                { current_password: currentPassword, new_password: newPassword },
                await checkTokenExpire(),
            );
            const { is_success, message } = request.data;
            if (is_success) {
                setNotification({ isOpen: true, isSuccess: true, message: 'password updated successfully' });
               onClose()
            } 
            else {
                if (message.includes('The current password you entered is incorrect')) {
                    setPasswordError('Incorrect password');
                } else {
                    setPasswordError(message);
                }
            }
        }
    }

    const modalContent = (
        <div>
                         <div className={styles.PasswordInputBox}>
                    <label className="ButtonText4">Current Password</label>
                    <form className="PasswordInput">
                        <input
                            className="InputText"
                            value={currentPassword}
                            onChange={e => handlePasswordChange(e, 'current')}
                            type="password"
                            autoComplete="off"
                            // onKeyDown={e => handleEnterPress(e)}
                        />
                    </form>
                </div>
            <div >
                <div className={styles.PasswordInputBox}>
                    <label className="ButtonText4">New Password</label>
                    <form className="PasswordInput">
                        <input
                            className="InputText"
                            value={newPassword}
                            onChange={e => handlePasswordChange(e, 'new')}
                            type="password"
                            autoComplete="off"
                            // onKeyDown={e => handleEnterPress(e)}
                        />
                    </form>
                </div>
           
            </div>
            <div className={styles.PasswordInputBox}>
                <label className="ButtonText4">Confirm Password</label>
                <div className="NewPasswordInput">
                    <form className="PasswordInput">
                        <input
                            className="InputText"
                            value={confirmPassword}
                            onChange={e => handlePasswordChange(e, 'confirm')}
                            // type={isShowPassword ? 'text' : 'password'}
                            type='password'
                            autoComplete="off"
                            // onKeyDown={e => handleEnterPress(e)}
                        />
                    </form>
                    {/* <PasswordEye
                        isShow={isShowPassword}
                        onClick={handleEyeClick}
                        openColor="#000000"
                        closeColor="#7F7F7F"
                        size={24}
                        value={newPassword}
                    /> */}
                </div>
            </div>
            <FormHelperText error={true}>{passwordError ? passwordError : null}</FormHelperText>
        </div>
    )

    const modalAction = (
        <div className={styles.PasswordModalAction}>
                             <Button
                            variant="contained"
                            onClick={onClose}
                            sx={{ ...btnStyle, backgroundColor: '#E0E0E0' }}
                        >
                            <span className="ButtonText1">Cancel</span>
                        </Button>
                             <Button
                            variant="contained"
                            onClick={handleUpdatePassword}
                            sx={{ ...btnStyle, backgroundColor:'#3E7BFA' }}
                        >
                            <span className="ButtonText1">Update</span>
                        </Button>
        </div>
    )
    return (
       <BaseModalFrame
       title={'Update Password'}
       isOpen={isModalOpen}
       contents={modalContent}
       action={modalAction}
       width={380}
       height={400}
       onClose={onClose}
       />
    );
}

export default PasswordModal;