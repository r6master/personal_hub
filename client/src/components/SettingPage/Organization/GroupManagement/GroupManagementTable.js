import React from 'react';
import { Avatar, Empty, Icon, Form, Select, notification } from 'antd';
import {
    setGroupUserItem,
    setGroupAssetItem,
    changeGroupUserRole,
    fetchGroupUserData,
} from '../../../../actions';
import { Tooltip } from '@material-ui/core';
import axios from 'axios';
import MaterialTable, { MTableBodyRow } from 'material-table';
import { checkTokenExpire, fetchToken } from '../../../../utils/auth';
import styles from '../../Style/Organization.module.css';
import '../../Style/Organization.css';
import { useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Plus from '../../../Common/Button/Plus';
import GroupUserAssignModal from './GroupUserAssign';

const tableStyle = { marginBottom: '1em', boxShadow: 'none' };
const { Option } = Select;

const GroupManagementTable = props => {
    const { companyID } = props;
    const history = useHistory();
    const dispatch = useDispatch();
    const groups = useSelector(state => state.groups);
    const buttons = useSelector(state => state.current_user.data.menu.buttons);
    const company_roles = useSelector(state => state.company_roles);
    const [isOpen, setIsOpen] = React.useState(false);

    const handleModalOpen = () => setIsOpen(!isOpen);

    const handleAssetDoubleClick = id => {
        history.push(`/resource/view/${id}`);
    };

    const handleUserRowStyle = rowData => {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === groups.selected_group_user_item
                    ? '#e6f7ff'
                    : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === groups.selected_group_user_item
                    ? '0.3em solid #1890ff'
                    : 'none',
        };
    };

    const handleAssetRowStyle = rowData => {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === groups.selected_group_asset_item
                    ? '#e6f7ff'
                    : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === groups.selected_group_asset_item
                    ? '0.3em solid #1890ff'
                    : 'none',
        };
    };

    const handleUserRowClick = (_e, data) => {
        if (groups.selected_group_user_item !== data.tableData.id) {
            dispatch(setGroupUserItem(data.tableData.id));
        }
    };

    const handleAssetRowClick = (_e, data) => {
        if (groups.selected_group_asset_item !== data.tableData.id) {
            dispatch(setGroupAssetItem(data.tableData.id));
        }
    };

    const handleDeleteUserGroup = async groupID => {
        const request = await axios.delete('/api/user_group', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: groupID },
        });

        const { is_success, message } = request.data;

        if (is_success) {
            notification.success({
                message,
            });
            dispatch(fetchGroupUserData(groups.selected_group_item));
        }
    };

    const getTableColumns = () => {
        return [
            {
                title: 'NAME',
                field: 'name',
                defaultSort: 'asc',
                cellStyle: {
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    maxWidth: 200,
                    minWidth: 150,
                },
                render: ({ name, profile_url, is_company_admin, is_banned }) => {
                    const firstName = name.split(' ')[0];
                    const lastName = name.split(' ')[1];
                    return (
                        <React.Fragment>
                            <Avatar className={styles.UserAvatar} src={`/${profile_url}`} size={30}>
                                {firstName[0].toUpperCase()}
                                {lastName[0].toUpperCase()}
                            </Avatar>
                            <span>
                                {name}{' '}
                                {is_company_admin && (
                                    <Tooltip title="This user is a company admin">
                                        <Icon className={styles.CrownIcon} type="crown" />
                                    </Tooltip>
                                )}
                                {is_banned && (
                                    <Tooltip title="This user is banned">
                                        <Icon className={styles.StopIcon} type="stop" />
                                    </Tooltip>
                                )}
                            </span>
                        </React.Fragment>
                    );
                },
            },
            { title: 'EMAIL', field: 'email', searchable: false },
            {
                title: 'ROLE',
                searchable: false,
                cellStyle: { whiteSpace: 'nowrap' },
                render: ({ name, role_name, user_id, tableData }) => {
                    if (tableData.id === groups.selected_group_user_item) {
                        return (
                            <Select
                                className={styles.Input}
                                disabled={
                                    buttons.find(({ feature_id }) => feature_id === 6313)
                                        ? false
                                        : true
                                }
                                defaultValue={role_name || 'No Assigned Role'}
                                onChange={async (value, option) => {
                                    const request = await axios.put(
                                        '/api/user_role',
                                        { id: user_id, role_id: value, role_name: option.key },
                                        await checkTokenExpire(),
                                    );
                                    const { is_success } = request.data;
                                    if (is_success) {
                                        dispatch(changeGroupUserRole(user_id, option.key));
                                        notification.success({
                                            message: `Successfully changed ${name}'s role`,
                                        });
                                    } else {
                                        notification.error({
                                            message: 'User role could not be changed',
                                        });
                                    }
                                }}
                            >
                                {company_roles.data.map(({ id, name }) => (
                                    <Option value={id} key={name}>
                                        {name}
                                    </Option>
                                ))}
                            </Select>
                        );
                    } else {
                        return <span>{role_name || 'No Assigned Role'}</span>;
                    }
                },
            },
            {
                title: '',
                field: 'delete',
                cellStyle: {
                    padding: 0
                },
                render: ({ group_id }) => {
                    return (
                        <button className={styles.RemoveButton} onClick={() => {
                            handleDeleteUserGroup(group_id);
                        }}>Remove</button>
                    );
                },
            },
        ];
    };

    const getColumns = () => {
        return [
            { title: 'TITLE', field: 'title', defaultSort: 'asc' },
            { title: 'TYPE', field: 'type', searchable: false },
            { title: 'CREATOR', field: 'creator', searchable: false },
        ];
    };

    const getUserTableLocalization = () => {
        return {
            body: {
                emptyDataSourceMessage: (groups.selected_group_user_item === null ||
                    groups.selected_group_user_data.length === 0) && (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ),
            },
            header: { actions: '' },
        };
    };

    const getAssetTableLocalization = () => {
        return {
            body: {
                emptyDataSourceMessage:
                    groups.selected_group_asset_item === null ||
                    groups.selected_group_asset_data.length === 0 ? (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ) : null,
            },
            header: { actions: '' },
        };
    };

    const getUserTableOptions = () => {
        return {
            actionsColumnIndex: -1,
            draggable: false,
            debounceInterval: 500,
            emptyRowsWhenPaging: false,
            headerStyle: {
                backgroundColor: '#1890ff',
                color: '#ffffff',
            },
            maxBodyHeight: '190px',
            minBodyHeight: '190px',
            pageSize: 10,
            pageSizeOptions: [5, 10, 25],
            paginationType: 'normal',
            rowStyle: handleUserRowStyle,
            search: true,
            searchFieldAlignment: 'left',
            showTitle: false,
        };
    };

    const getAssetTableOptions = () => {
        return {
            actionsColumnIndex: -1,
            draggable: false,
            debounceInterval: 500,
            emptyRowsWhenPaging: false,
            headerStyle: {
                backgroundColor: '#1890ff',
                color: '#ffffff',
            },
            maxBodyHeight: '190px',
            minBodyHeight: '190px',
            pageSize: 10,
            pageSizeOptions: [5, 10, 25],
            paginationType: 'normal',
            rowStyle: handleAssetRowStyle,
            search: false,
            toolbar: false,
            searchFieldAlignment: 'left',
            showTitle: false,
        };
    };

    return (
        <div>
            <Form.Item label={'User'} className="AddUserBtnContainer">
                <span className={styles.AddUserBtn}>
                    <Plus onClick={handleModalOpen} />
                </span>
                <MaterialTable
                    columns={getTableColumns()}
                    data={groups.selected_group_user_data}
                    localization={getUserTableLocalization()}
                    options={getUserTableOptions()}
                    style={tableStyle}
                    onRowClick={handleUserRowClick}
                />
            </Form.Item>
            <Form.Item label={'Content'}>
                <MaterialTable
                    columns={getColumns()}
                    data={groups.selected_group_asset_data}
                    localization={getAssetTableLocalization()}
                    options={getAssetTableOptions()}
                    style={tableStyle}
                    components={{
                        Row: props => (
                            <MTableBodyRow
                                onDoubleClick={() => handleAssetDoubleClick(props.data.id)}
                                {...props}
                            />
                        ),
                    }}
                    onRowClick={handleAssetRowClick}
                />
            </Form.Item>
            <GroupUserAssignModal isOpen={isOpen} companyID={companyID} onClose={handleModalOpen} />
        </div>
    );
};

export default GroupManagementTable;
