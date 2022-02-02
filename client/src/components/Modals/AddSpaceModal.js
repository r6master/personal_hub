import * as React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { CancelButtonStyle, InputDisplayNone, AddUserStyle, UserListStyle } from './ModalStyle';
import {
    Button,
    Chip,
    TextField,
    FormGroup,
    FormControlLabel,
    Checkbox,
    FormControl,
    InputLabel,
    Input,
    InputAdornment,
    IconButton,
    Snackbar,
    Stack,
    FormLabel,
    Alert,
} from '@mui/material';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DateTimePicker from '@mui/lab/DateTimePicker';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import DeleteIcon from '@mui/icons-material/Delete';
import NoEncryptionIcon from '@mui/icons-material/NoEncryption';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import styles from './Modals.module.css';
import { getBase64Async } from '../../utils/getBase64Async';
import { useDispatch, useSelector } from 'react-redux';
import InviteModal from './InviteModal';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { authorizeRequest } from '../../utils/token';
import { fetchSpaceListData } from '../../actions';

const AddSpaceModal = props => {
    const dispatch = useDispatch();
    const [values, setValues] = React.useState({
        title: null,
        description: null,
        password: null,
        is_public: false,
        time_start: null,
        showPassword: false,
        is_change_password: false,
        thumbnail_url: null,
    });
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [thumbnail, setThumbnail] = React.useState(null);
    const [inviteUser, setInviteUser] = React.useState([]);
    const [isAddModalVisible, setIsAddModalVisible] = React.useState(false);
    const current_user = useSelector(state => state.current_user);
    const spaces = useSelector(state => state.spaces);

    const handleAddSpace = async () => {
        if (values.title === null || values.title === '') {
            setNotification({
                open: true,
                message: 'No title',
                type: 'error',
            });
            return;
        }

        if (values.time_start === '') {
            setNotification({
                open: true,
                message: 'There is no start time',
                type: 'error',
            });
            return;
        }

        const request1 = await axios.post(
            '/api/space',
            {
                ...values,
                thumbnail_file: thumbnail,
            },
            authorizeRequest(),
        );
        const { is_success, address, message } = request1.data;
        if (is_success) {
            const request2 = await axios.put(
                '/api/space_invite_user',
                {
                    users: inviteUser,
                    address: address,
                    password: values.password,
                },
                authorizeRequest(),
            );
            if (!request2.data.is_success) {
                setNotification({
                    open: true,
                    message: 'Space could not invite user',
                    type: 'error',
                });
            }
            setNotification({ open: true, message: message, type: 'success' });
            const page = spaces.current_page === 0 ? 0 : spaces.current_page - 1;
            dispatch(fetchSpaceListData(true, 6, page, null));
            initEditData();
            props.onClose();
        } else {
            setNotification({ open: true, message: 'Space could not be created', type: 'error' });
        }
    };
    const handleClose = () => {
        initEditData();
        props.onClose();
    };
    const initEditData = () => {
        setValues({
            title: null,
            description: null,
            password: null,
            is_public: false,
            time_start: null,
            showPassword: false,
            is_change_password: false,
            thumbnail_url: null,
            is_start: false,
        });
        setThumbnail(null);
        setInviteUser([]);
    };

    // data edit function start
    const handleChange = prop => event => {
        setValues({ ...values, [prop]: event.target.value });
    };

    const handleChangeDateTime = prop => event => {
        setValues({ ...values, [prop]: event });
    };

    const handleChangeCheck = prop => event => {
        setValues({ ...values, [prop]: event.target.checked });
    };

    const handleChangeThumbnail = prop => async event => {
        setThumbnail(await getBase64Async(event.target.files[0]));
        setValues({ ...values, [prop]: URL.createObjectURL(event.target.files[0]) });
    };

    const handleThumbnailDelete = prop => event => {
        setValues({ ...values, [prop]: null });
    };
    // data edit function end

    const handleMouseDownPassword = event => {
        event.preventDefault();
    };

    const handleClickShowPassword = () => {
        setValues({
            ...values,
            showPassword: !values.showPassword,
        });
    };

    const handleAddModalCancel = () => {
        setIsAddModalVisible(false);
    };
    const handleAddUser = user => {
        let tempUsers = inviteUser;
        tempUsers.push(user);
        setInviteUser(tempUsers);
        setIsAddModalVisible(false);
    };
    const handleAddModalOpen = () => {
        setIsAddModalVisible(true);
    };

    const handleUserDelete = label => {
        setInviteUser(inviteUser.filter(element => element !== label));
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };
    return (
        <div>
            <Dialog aria-labelledby="customized-dialog-title" open={props.visible}>
                <DialogTitle id="customized-dialog-title">Create Space</DialogTitle>
                <DialogContent dividers>
                    <Stack>
                        {values.thumbnail_url !== null && (
                            <img className={styles.CreateThumbnail} src={values.thumbnail_url} />
                        )}
                        <span>
                            <label htmlFor="icon-button-file">
                                <Input
                                    accept="image/*"
                                    id="icon-button-file"
                                    type="file"
                                    onChange={handleChangeThumbnail('thumbnail_url')}
                                    style={InputDisplayNone}
                                />
                                <IconButton
                                    color="primary"
                                    aria-label="upload picture"
                                    component="span"
                                >
                                    <PhotoCameraIcon />
                                </IconButton>
                            </label>
                            <IconButton
                                color="error"
                                onClick={handleThumbnailDelete('thumbnail_url')}
                                component="span"
                            >
                                <DeleteIcon />
                            </IconButton>
                        </span>

                        <FormGroup>
                            <FormControl variant="standard">
                                <InputLabel htmlFor="component-simple">Title</InputLabel>
                                <Input
                                    required
                                    id="component-simple"
                                    value={values.title}
                                    onChange={handleChange('title')}
                                />
                            </FormControl>
                            <FormControl variant="standard">
                                <InputLabel htmlFor="component-simple">Description</InputLabel>
                                <Input
                                    id="component-simple"
                                    value={values.description}
                                    onChange={handleChange('description')}
                                />
                            </FormControl>
                            <FormControl variant="standard">
                                <InputLabel htmlFor="standard-adornment-password">
                                    Password
                                </InputLabel>
                                <Input
                                    id="standard-adornment-password"
                                    type={values.showPassword ? 'text' : 'password'}
                                    value={values.password}
                                    onChange={handleChange('password')}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <IconButton
                                                aria-label="toggle password visibility"
                                                onClick={handleClickShowPassword}
                                                onMouseDown={handleMouseDownPassword}
                                            >
                                                {values.showPassword ? (
                                                    <VisibilityOffIcon />
                                                ) : (
                                                    <VisibilityIcon />
                                                )}
                                            </IconButton>
                                        </InputAdornment>
                                    }
                                />
                            </FormControl>
                            <FormControlLabel
                                control={<Checkbox onChange={handleChangeCheck('is_start')} />}
                                label="Instant Space Start"
                            />
                            {values.is_start && (
                                <FormControl variant="standard">
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DateTimePicker
                                            label="Start Time"
                                            value={values.time_start}
                                            onChange={handleChangeDateTime('time_start')}
                                            renderInput={params => (
                                                <TextField variant="standard" {...params} />
                                            )}
                                        />
                                    </LocalizationProvider>
                                </FormControl>
                            )}
                            <FormControlLabel
                                control={<Checkbox onChange={handleChangeCheck('is_public')} />}
                                label="Public"
                            />
                            <FormControl variant="standard">
                                <div className={styles.SearchBox}>
                                    <FormLabel>Invite</FormLabel>
                                    <IconButton
                                        color="primary"
                                        aria-label="add-user"
                                        component="span"
                                        style={AddUserStyle}
                                        onClick={handleAddModalOpen}
                                    >
                                        <PersonAddAltIcon />
                                    </IconButton>
                                </div>
                                <div className={styles.InviteBox}>
                                    {inviteUser.map(element => {
                                        return (
                                            <Chip
                                                style={UserListStyle}
                                                icon={<PersonOutlineIcon />}
                                                label={element}
                                                onDelete={() => handleUserDelete(element)}
                                            />
                                        );
                                    })}
                                </div>
                            </FormControl>
                        </FormGroup>
                    </Stack>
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
                        onClick={handleAddSpace}
                        startIcon={<AddIcon />}
                        variant="outlined"
                        color="primary"
                    >
                        Create
                    </Button>
                </DialogActions>
            </Dialog>
            <InviteModal
                onCancel={handleAddModalCancel}
                title="Invite User"
                companyID={current_user.data.company_id}
                visible={isAddModalVisible}
                onAdd={handleAddUser}
            />
            <Snackbar
                open={notification.open}
                autoHideDuration={6000}
                onClose={handleNotificationClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert
                    onClose={handleNotificationClose}
                    severity={notification.type}
                    sx={{ width: '100%' }}
                >
                    {notification.message}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default AddSpaceModal;
