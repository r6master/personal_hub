import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Card,
    CardHeader,
    Typography,
    CardContent,
    CardActions,
    Button,
    Avatar,
    AvatarGroup,
    Chip,
    Box,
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
    Alert,
    Stack,
} from '@mui/material';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DateTimePicker from '@mui/lab/DateTimePicker';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import { LoadingButton } from '@mui/lab';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import PublicIcon from '@mui/icons-material/Public';
import PublicOffIcon from '@mui/icons-material/PublicOff';
import LockIcon from '@mui/icons-material/Lock';
import NoEncryptionIcon from '@mui/icons-material/NoEncryption';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import ContentPasteOffIcon from '@mui/icons-material/ContentPasteOff';
import styles from '../Space.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { getBase64Async } from '../../../utils/getBase64Async';
import {
    DetailCardHeaderTypographyPropsStyle,
    linkCopyStyle,
    EditButtonStyle,
    DeleteButtonStyle,
    ActionDetailCardStyle,
    SelectedMessageStyle,
    contentStyle,
    CancelButtonStyle,
    SaveButtonStyle,
    InputDisplayNone,
} from '../SpaceStyle';
import { getLocalTime } from '../../../utils/getLocalTime';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { authorizeRequest } from '../../../utils/token';
import { fetchSpaceData, resetSpace } from '../../../actions';
import DeleteMessage from '../../Modals/DeleteMessage';
const SpaceDetailCard = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const [loading, setLoading] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isSave, setIsSave] = useState(true);
    const [values, setValues] = useState(null);
    const [thumbnail, setThumbnail] = useState(null);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        if(spaces.space !== null)
            initEditData();
    }, [spaces.space]);

    const initEditData = () => {
        setValues({
            title: spaces.space.title,
            description: spaces.space.description,
            password: null,
            is_public: spaces.space.is_public,
            time_start: spaces.space.time_start,
            showPassword: false,
            is_change_password: false,
            thumbnail_url: spaces.space.thumbnail_url,
        });
        setThumbnail(null);
        setIsSave(true);
    };

    // data edit function start
    const handleChange = prop => event => {
        setValues({ ...values, [prop]: event.target.value });
        setIsSave(false);
    };

    const handleChangeDateTime = prop => event => {
        setValues({ ...values, [prop]: event });
        setIsSave(false);
    };

    const handleChangeCheck = prop => event => {
        setValues({ ...values, [prop]: event.target.checked });
        setIsSave(false);
    };

    const handleChangeThumbnail = prop => async event => {
        setThumbnail(await getBase64Async(event.target.files[0]));
        setValues({ ...values, [prop]: URL.createObjectURL(event.target.files[0]) });
        setIsSave(false);
    };

    const handleThumbnailDelete = prop => event => {
        setValues({ ...values, [prop]: null });
        setIsSave(false);
    };
    // data edit function end

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleClickShowPassword = () => {
        setValues({
            ...values,
            showPassword: !values.showPassword,
        });
    };

    const handleMouseDownPassword = event => {
        event.preventDefault();
    };

    const handleSaveClick = async () => {
        setLoading(true);
        if (values.title === '') {
            setNotification({ open: true, message: 'title is required', type: 'error' });
            setLoading(false);
            return;
        }
        const request = await axios.put(
            '/api/space',
            { ...values, space_id: spaces.space.id, thumbnail_file: thumbnail },
            authorizeRequest(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            setNotification({ open: true, message: message, type: 'success' });
        } else {
            setNotification({ open: true, message: 'Space could not be modified', type: 'error' });
        }
        dispatch(fetchSpaceData(spaces.space.id));
        initEditData();
        setLoading(false);
        setIsEdit(false);
    };
    const handleDeleteClick = async () => {
        setLoading(true);
        const request = await axios.delete(
            `/api/space?space_id=${spaces.space.id}`,
            authorizeRequest(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            setNotification({ open: true, message: message, type: 'success' });
            dispatch(resetSpace());
        } else {
            setNotification({ open: true, message: 'Space could not be delete', type: 'error' });
        }
        initEditData();
        setLoading(false);
        setIsEdit(false);
    };

    const handleCancelClick = () => {
        setIsEdit(false);
    };

    const handleClickEdit = () => {
        setIsEdit(true);
    };

    return (
        <Card className={styles.DetailCard}>
            <CardHeader
                className={styles.DetailCardHeader}
                titleTypographyProps={DetailCardHeaderTypographyPropsStyle}
                title="Detail"
            />
            {spaces.space !== null ? (
                <CardContent style={ActionDetailCardStyle}>
                    {isEdit ? (
                        <Stack>
                            <img src={values.thumbnail_url} className={styles.ThumbnailImage} />
                            <span>
                                <label htmlFor="icon-button-file">
                                    <InputDisplayNone
                                        accept="image/*"
                                        id="icon-button-file"
                                        type="file"
                                        onChange={handleChangeThumbnail('thumbnail_url')}
                                        className={styles.ThumbnailInput}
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
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            value={values.is_password}
                                            onChange={handleChangeCheck('is_change_password')}
                                        />
                                    }
                                    label="Password change"
                                />
                                {values.is_change_password && (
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
                                )}

                                <FormControlLabel
                                    control={<Checkbox onChange={handleChangeCheck('is_public')} />}
                                    label="Public"
                                />
                                <FormControl variant="standard">
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DateTimePicker
                                            label="Date&Time picker"
                                            value={values.time_start}
                                            onChange={handleChangeDateTime('time_start')}
                                            renderInput={params => (
                                                <TextField variant="standard" {...params} />
                                            )}
                                        />
                                    </LocalizationProvider>
                                </FormControl>
                            </FormGroup>
                        </Stack>
                    ) : (
                        <Stack>
                            <img
                                src={spaces.space.thumbnail_url}
                                className={styles.ThumnailImage}
                            />
                            <article>
                                <Typography variant="subtitle2">Title</Typography>
                                <Typography variant="caption">{spaces.space.title}</Typography>
                            </article>
                            <article>
                                <Typography variant="subtitle2">Description</Typography>
                                <Typography variant="caption">
                                    {spaces.space.description}
                                </Typography>
                            </article>
                            <article>
                                <Typography variant="subtitle2">Password required</Typography>
                                <Typography variant="caption">
                                    {spaces.space.is_password ? (
                                        <LockIcon fontSize="small" />
                                    ) : (
                                        <NoEncryptionIcon fontSize="small" />
                                    )}
                                </Typography>
                            </article>
                            <article>
                                <Typography variant="subtitle2">Public</Typography>
                                <Typography variant="caption">
                                    {spaces.space.is_public ? (
                                        <PublicIcon fontSize="small" />
                                    ) : (
                                        <PublicOffIcon fontSize="small" />
                                    )}
                                </Typography>
                            </article>
                        </Stack>
                    )}
                    <Stack>
                        <article>
                            <Typography variant="subtitle2">Owner</Typography>
                            <Typography variant="caption">{spaces.space.email}</Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Created</Typography>
                            <Typography variant="caption">
                                {getLocalTime(spaces.space.time_create).fullDate}
                            </Typography>
                        </article>
                        {!isEdit && (
                            <article>
                                <Typography variant="subtitle2">Started</Typography>
                                <Typography variant="caption">
                                    {getLocalTime(spaces.space.time_start).fullDate}
                                </Typography>
                            </article>
                        )}
                        <article>
                            <Typography variant="subtitle2">Users</Typography>

                            <AvatarGroup max={4} className={styles.AvatarBox}>
                                {spaces.space.space_entry_users.length !== 0 &&
                                    spaces.space.space_entry_users.map(element => {
                                        if (element.profile_url === null) {
                                            return (
                                                <Avatar
                                                    alt={
                                                        element.first_name[0] + element.last_name[0]
                                                    }
                                                >
                                                    {element.first_name[0].toUpperCase()}
                                                    {element.last_name[0].toUpperCase()}
                                                </Avatar>
                                            );
                                        }
                                        return (
                                            <Avatar
                                                alt={element.first_name[0] + element.last_name[0]}
                                                src={element.profile_url}
                                            />
                                        );
                                    })}
                                <Avatar>N</Avatar>
                                <Avatar>N</Avatar>
                                <Avatar>N</Avatar>
                            </AvatarGroup>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Contents</Typography>
                            <div className={styles.contentsBox}>
                                <Chip
                                    style={contentStyle}
                                    icon={<ViewInArIcon />}
                                    label="contents1"
                                />
                                <Chip
                                    style={contentStyle}
                                    icon={<ViewInArIcon />}
                                    label="contents2"
                                />
                                <Chip
                                    style={contentStyle}
                                    icon={<ViewInArIcon />}
                                    label="contents3"
                                />
                                <Chip
                                    style={contentStyle}
                                    icon={<ViewInArIcon />}
                                    label="contents4"
                                />
                                <Chip
                                    style={contentStyle}
                                    icon={<ViewInArIcon />}
                                    label="contents5"
                                />
                                {spaces.space.contents.map(element => {
                                    return <Chip icon={<ViewInArIcon />} label="contents1" />;
                                })}
                            </div>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Connect Address</Typography>
                            <CopyToClipboard
                                text={`https://emvhub.zinnotech.com/${spaces.space.address}`}
                            >
                                <Button style={linkCopyStyle}>
                                    https://emvhub.zinnotech.com/{spaces.space.address}
                                </Button>
                            </CopyToClipboard>
                        </article>
                    </Stack>
                    {isEdit ? (
                        <Stack>
                            <CardActions>
                                <LoadingButton
                                    onClick={handleSaveClick}
                                    disabled={isSave}
                                    loading={loading}
                                    loadingPosition="start"
                                    startIcon={<SaveIcon />}
                                    variant="outlined"
                                    style={SaveButtonStyle}
                                >
                                    Save
                                </LoadingButton>
                            </CardActions>
                            <CardActions>
                                <Button
                                    onClick={handleCancelClick}
                                    startIcon={<CloseIcon />}
                                    variant="outlined"
                                    style={CancelButtonStyle}
                                >
                                    Cancel
                                </Button>
                            </CardActions>
                        </Stack>
                    ) : (
                        <Stack>
                            <CardActions>
                                <LoadingButton
                                    onClick={handleClickEdit}
                                    loadingPosition="start"
                                    startIcon={<EditIcon />}
                                    variant="contained"
                                    style={EditButtonStyle}
                                >
                                    Edit
                                </LoadingButton>
                            </CardActions>
                            <CardActions>
                                <LoadingButton
                                    onClick={handleDeleteClick}
                                    loading={loading}
                                    loadingPosition="start"
                                    startIcon={<DeleteIcon />}
                                    variant="contained"
                                    style={DeleteButtonStyle}
                                >
                                    DELETE
                                </LoadingButton>
                            </CardActions>
                        </Stack>
                    )}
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
                    <DeleteMessage></DeleteMessage>
                </CardContent>
            ) : (
                <Typography style={SelectedMessageStyle}>Select a row for detail</Typography>
            )}
        </Card>
    );
};
export default SpaceDetailCard;
