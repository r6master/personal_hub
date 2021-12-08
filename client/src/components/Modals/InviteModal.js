import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CloseIcon from '@mui/icons-material/Close';
import Typography from '@mui/material/Typography';
import { CancelButtonStyle, DeleteMessageStyle, DeleteTitleStyle } from './ModalStyle';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAssignUserCompanyUsers, fetchAssignUserDomainUser } from '../../actions';
import AddIcon from '@mui/icons-material/Add';

const InviteModal = props => {
    const dispatch = useDispatch();
    const assignUsers = useSelector(state => state.assignUsers);
    const [user, setUser] = React.useState('');

    const handleClickOpen = () => {
        props.onAdd(user);
    };
    const handleClose = () => {
        props.onCancel();
    };

    const handleInputSearch = event => {
        if (event.target.value !== null && event.target.value.length >= 2) {
            if (/\S+@\S+\.\S+/.test(event.target.value)) {
                dispatch(fetchAssignUserDomainUser(event.target.value));
            } else {
                dispatch(fetchAssignUserCompanyUsers(props.companyID, event.target.value));
            }
        }
    };

    return (
        <Dialog aria-labelledby="customized-dialog-title" open={props.visible}>
            <DialogTitle id="customized-dialog-title">{props.title}</DialogTitle>
            <DialogContent dividers>
                <Autocomplete
                    id="combo-box-demo"
                    options={assignUsers.users_data.map(option => option.email)}
                    sx={{ width: 400 }}
                    onChange={event => setUser(event.target.textContent)}
                    renderInput={params => (
                        <TextField {...params} onChange={handleInputSearch} label="Invite User" />
                    )}
                />
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={handleClose}
                    startIcon={<CloseIcon />}
                    variant="outlined"
                    style={CancelButtonStyle}
                >
                    Cancel
                </Button>
                <Button
                    disabled={user === '' ? true : false}
                    onClick={handleClickOpen}
                    startIcon={<AddIcon />}
                    variant="outlined"
                    color="primary"
                >
                    Invite
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default InviteModal;
