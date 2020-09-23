import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Card, Empty, Typography } from 'antd';
import MaterialTable from 'material-table';
import { Menu, MenuItem } from '@material-ui/core';
import Loader from '../Loader';
import { resetGuideData } from '../../actions';
import AssignGuideUserModal from '../Modals/AssignGuideUserModal';
import RemoveGuideUserModal from '../Modals/RemoveGuideUserModal';
import styles from './AssignableGuideDetailCard.module.css';

const tableStyles = {
  table: { marginBottom: '1em', boxShadow: 'none' },
};
const columns = [
  {
    title: 'FIRST NAME',
    field: 'first_name',
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      maxWidth: 180,
    },
  },
  {
    title: 'LAST NAME',
    field: 'last_name',
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      maxWidth: 180,
    },
  },
  {
    title: 'MULTIPLE REPORT',
    field: 'is_multiple_report',
  },
];
const style = {
  height: '85%',
  overflowY: 'scroll',
  overflowWrap: 'break-word',
};

class AssignableGuideDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      anchorEl: null,
      selectedUserData: null,
      assignModalVisible: false,
      removeModalVisible: false,
    };
    this.handleMenuOpen = this.handleMenuOpen.bind(this);
    this.handleMenuClose = this.handleMenuClose.bind(this);
    this.handleAssignModalOpen = this.handleAssignModalOpen.bind(this);
    this.handleAssignModalClose = this.handleAssignModalClose.bind(this);
    this.handleRemoveModalOpen = this.handleRemoveModalOpen.bind(this);
    this.handleRemoveModalClose = this.handleRemoveModalClose.bind(this);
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

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderActions() {
    return [
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Assign User',
        isFreeAction: true,
        onClick: this.handleAssignModalOpen,
      },
      {
        icon: 'more_vert',
        iconProps: { color: 'action' },
        tooltip: 'More',
        onClick: (e, data) => this.handleMenuOpen(e, data),
      },
    ];
  }

  renderAssignableGuideDetail(data) {
    const options = {
      actionsColumnIndex: -1,
      debounceInterval: 500,
      draggable: false,
      headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
      paging: false,
      search: false,
      showTitle: false,
    };
    const localization = {
      body: {
        emptyDataSourceMessage: !this.props.is_fetching_users &&
          this.props.assigned_guide_users.data.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ),
      },
      header: { actions: '' },
    };
    return (
      <>
        <Typography>Title: {data.title}</Typography>
        <Typography>Assigned Users:</Typography>
        <MaterialTable
          actions={this.renderActions()}
          columns={columns}
          data={this.props.assigned_guide_users.data}
          isLoading={this.props.assigned_guide_users.is_fetching}
          localization={localization}
          options={options}
          style={tableStyles.table}
        />
      </>
    );
  }

  render() {
    const { data, is_fetching } = this.props.assignable_guide;
    return (
      <>
        <Card bodyStyle={style} className={styles.DetailCard} title='Detail'>
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.guide_id && this.renderDefaultMessage()}
          {!is_fetching &&
            data.guide_id &&
            this.renderAssignableGuideDetail(data)}
        </Card>
        <Menu
          keepMounted
          anchorEl={this.state.anchorEl}
          open={Boolean(this.state.anchorEl)}
          onClose={this.handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              console.log(this.state.selectedUserData);
              this.handleMenuClose();
            }}
          >
            Edit
          </MenuItem>
          <MenuItem onClick={this.handleRemoveModalOpen}>Remove</MenuItem>
        </Menu>
        <AssignGuideUserModal
          visible={this.state.assignModalVisible}
          onClose={this.handleAssignModalClose}
        />
        <RemoveGuideUserModal
          visible={this.state.removeModalVisible}
          onClose={this.handleRemoveModalClose}
          selectedUserData={this.state.selectedUserData}
        />
      </>
    );
  }
}

function mapStateToProps({ assignable_guide, assigned_guide_users }) {
  return {
    assignable_guide,
    assigned_guide_users,
  };
}

export default withRouter(
  connect(mapStateToProps, { resetGuideData })(AssignableGuideDetailCard)
);
