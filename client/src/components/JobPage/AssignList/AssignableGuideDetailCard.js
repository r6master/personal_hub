import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Card, Select, Typography, notification } from 'antd';
import MaterialTable from 'material-table';
import { Menu, MenuItem } from '@material-ui/core';
import Loader from '../../Loader';
import { authorizeRequest } from '../../../utils/token';
import { updateAssignedGuide } from '../../../actions';
import AssignGuideUserModal from '../../Modals/AssignGuideUserModal';
import RemoveGuideUserModal from '../../Modals/RemoveGuideUserModal';
import styles from '../Style/Assign.module.css';

const { Option } = Select;
const { Text } = Typography;

const style = {
    card: {
        height: '90%',
        overflowY: 'scroll',
        overflowWrap: 'break-word',
    },
    table: { marginBottom: '1em', boxShadow: 'none', marginTop: '1em' },
};

class AssignableGuideDetailCard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            anchorEl: null,
            selectedUserData: null,
            assignModalVisible: false,
            isEditing: false,
            removeModalVisible: false,
            selectedRow: null,
        };
        this.handleMenuOpen = this.handleMenuOpen.bind(this);
        this.handleMenuClose = this.handleMenuClose.bind(this);
        this.handleAssignModalOpen = this.handleAssignModalOpen.bind(this);
        this.handleAssignModalClose = this.handleAssignModalClose.bind(this);
        this.handleRemoveModalOpen = this.handleRemoveModalOpen.bind(this);
        this.handleRemoveModalClose = this.handleRemoveModalClose.bind(this);
        this.handleSelectChange = this.handleSelectChange.bind(this);
        this.handleRowStyle = this.handleRowStyle.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.toggleEdit = this.toggleEdit.bind(this);
    }

    componentDidUpdate(prevProps, prevState) {
        if (prevProps.assignable_guide.data.id !== this.props.assignable_guide.data.id) {
            this.setState({ selectedRow: null });
        }

        if (prevState.selectedRow !== this.state.selectedRow) {
            this.setState({ isEditing: false });
        }
    }

    handleMenuOpen(e, data) {
        this.setState({ anchorEl: e.currentTarget, selectedUserData: data });
    }

    handleMenuClose() {
        this.setState({ anchorEl: null });
    }

    handleAssignModalOpen() {
        this.setState({ assignModalVisible: true });
    }

    handleAssignModalClose() {
        this.setState({ assignModalVisible: false });
    }

    handleRemoveModalOpen() {
        this.setState({ removeModalVisible: true });
    }

    handleRemoveModalClose() {
        this.setState({ removeModalVisible: false });
    }

    async handleSelectChange(value) {
        const formData = {
            id: this.state.selectedUserData.id,
            is_multiple_report: value,
        };
        const request = await axios.put('/api/assign_guide', formData, authorizeRequest());
        const { is_success, guide } = request.data;
        if (is_success) {
            this.props.updateAssignedGuide(guide);
            notification.success({
                message: 'Assigned guide information has been successfully updated',
            });
        } else {
            notification.error({ message: 'Guide could not be removed' });
        }
    }

    handleRowStyle(rowData) {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === this.state.selectedRow ? '#e6f7ff' : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === this.state.selectedRow
                    ? '0.3em solid #1890ff'
                    : 'none',
        };
    }

    handleRowClick(_e, data) {
        if (this.state.selectedRow !== data.tableData.id) {
            this.setState({ selectedRow: data.tableData.id });
        }
    }

    toggleEdit() {
        this.setState(prevState => ({ isEditing: !prevState.isEditing }));
    }

    renderLoading() {
        return <Loader delay={1000} height="100%" tip="" />;
    }

    renderDefaultMessage() {
        return <Typography>Select a row for detail</Typography>;
    }

    renderActions() {
        return [
            rowData => {
                if (rowData.tableData.id === this.state.selectedRow) {
                    if (this.state.isEditing) {
                        return {
                            icon: 'close',
                            iconProps: { color: 'action' },
                            tooltip: 'Cancel',
                            onClick: this.toggleEdit,
                        };
                    } else {
                        return {
                            icon: 'more_vert',
                            iconProps: { color: 'action' },
                            tooltip: 'More',
                            onClick: (e, data) => this.handleMenuOpen(e, data),
                        };
                    }
                }
            },
        ];
    }

    renderColumns() {
        if (this.props.assigned_guide_users.data.length === 0) return [];
        return [
            {
                title: 'FIRST NAME',
                field: 'first_name',
                headerStyle: { whiteSpace: 'nowrap' },
                cellStyle: {
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    minWidth: 100,
                    maxWidth: 100,
                },
            },
            {
                title: 'LAST NAME',
                field: 'last_name',
                headerStyle: { whiteSpace: 'nowrap' },
                cellStyle: {
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    minWidth: 100,
                    maxWidth: 100,
                },
            },
            {
                title: 'MULTIPLE REPORT',
                field: 'is_multiple_report',
                headerStyle: {
                    whiteSpace: 'nowrap',
                    minWidth: 150,
                    maxWidth: 150,
                },
                cellStyle: {
                    textAlign: 'center',
                    minWidth: 150,
                    maxWidth: 150,
                },
                render: rowData => {
                    if (this.state.isEditing && rowData.tableData.id === this.state.selectedRow) {
                        return (
                            <Select
                                defaultValue={rowData.is_multiple_report.toString()}
                                onChange={value => {
                                    this.setState(prevState => ({
                                        isEditing: !prevState.isEditing,
                                    }));
                                    this.handleSelectChange(value);
                                }}
                            >
                                <Option value="false">false</Option>
                                <Option value="true">true</Option>
                            </Select>
                        );
                    } else {
                        return <span>{rowData.is_multiple_report.toString()}</span>;
                    }
                },
            },
        ];
    }

    renderAssignableGuideDetail(data) {
        const options = {
            actionsColumnIndex: -1,
            debounceInterval: 500,
            draggable: false,
            headerStyle: {
                backgroundColor: '#1890ff',
                color: '#ffffff',
                maxWidth: 100,
                minWidth: 100,
            },
            paging: false,
            rowStyle: this.handleRowStyle,
            search: false,
            showTitle: false,
            toolbar: false,
        };
        const localization = {
            body: {
                emptyDataSourceMessage: !this.props.is_fetching_users &&
                    this.props.assigned_guide_users.data.length === 0 && (
                        <span>There are no assigned users for this guide</span>
                    ),
            },
            header: { actions: '' },
        };
        return (
            <React.Fragment>
                <Typography>
                    <Text strong>Title:</Text> {data.title}
                </Typography>
                <Typography>
                    <Text strong>Assigned Users: </Text>
                    <Button
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 4101)
                                ? false
                                : true
                        }
                        size="small"
                        icon="plus"
                        type="primary"
                        shape="circle"
                        onClick={this.handleAssignModalOpen}
                    />
                </Typography>
                <MaterialTable
                    actions={this.renderActions()}
                    columns={this.renderColumns()}
                    data={this.props.assigned_guide_users.data}
                    isLoading={this.props.assigned_guide_users.is_fetching}
                    localization={localization}
                    options={options}
                    style={style.table}
                    onRowClick={this.handleRowClick}
                />
            </React.Fragment>
        );
    }

    render() {
        const { data, is_fetching } = this.props.assignable_guide;
        return (
            <React.Fragment>
                <Card bodyStyle={style.card} className={styles.DetailCard} title="Detail">
                    {is_fetching && this.renderLoading()}
                    {!is_fetching && !data.id && this.renderDefaultMessage()}
                    {!is_fetching && data.id && this.renderAssignableGuideDetail(data)}
                </Card>
                <Menu
                    keepMounted
                    anchorEl={this.state.anchorEl}
                    open={Boolean(this.state.anchorEl)}
                    onClose={this.handleMenuClose}
                >
                    <MenuItem
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 4103)
                                ? false
                                : true
                        }
                        onClick={() => {
                            this.toggleEdit();
                            this.handleMenuClose();
                        }}
                    >
                        Edit
                    </MenuItem>
                    <MenuItem
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 4102)
                                ? false
                                : true
                        }
                        className={styles.WarningText}
                        onClick={() => {
                            this.handleRemoveModalOpen();
                            this.handleMenuClose();
                        }}
                    >
                        Remove
                    </MenuItem>
                </Menu>
                {this.state.assignModalVisible && (
                    <AssignGuideUserModal
                        visible={this.state.assignModalVisible}
                        onClose={this.handleAssignModalClose}
                    />
                )}
                {this.state.removeModalVisible && (
                    <RemoveGuideUserModal
                        visible={this.state.removeModalVisible}
                        onClose={this.handleRemoveModalClose}
                        selectedUserData={this.state.selectedUserData}
                    />
                )}
            </React.Fragment>
        );
    }
}

function mapStateToProps({ assignable_guide, assigned_guide_users, current_user }) {
    return {
        assignable_guide,
        assigned_guide_users,
        buttons: current_user.data.menu.buttons,
    };
}

export default connect(mapStateToProps, { updateAssignedGuide })(AssignableGuideDetailCard);
