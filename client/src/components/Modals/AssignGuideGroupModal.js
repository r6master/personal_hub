import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Breadcrumb, Icon, Modal, Table, notification } from 'antd';
import {
  changeGuideGroup,
  fetchGuideGroup,
  resetGuideGroup,
} from '../../actions';
import styles from './Modals.module.css';

const columns = [
  {
    title: 'GROUP',
    dataIndex: 'group',
    key: 'group',
    render: (_text, { g1_name, g2_name, g3_name, g4_name }) => (
      <Breadcrumb separator='>'>
        <Breadcrumb.Item>{g1_name}</Breadcrumb.Item>
        <Breadcrumb.Item>{g2_name}</Breadcrumb.Item>
        <Breadcrumb.Item>{g3_name}</Breadcrumb.Item>
        <Breadcrumb.Item>{g4_name}</Breadcrumb.Item>
      </Breadcrumb>
    ),
  },
];

class AssignGuideGroupModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isModifying: false };
    this.handleModalCancel = this.handleModalCancel.bind(this);
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  handleModalCancel() {
    this.props.onCancel();
    if (this.props.guide_mode === 'CREATE') this.props.resetGuideGroup();
    if (this.state.isModifying) this.props.fetchGuideGroup(this.props.guide_id);
    this.setState({ isModifying: false });
  }

  handleModalOk() {
    if (this.props.guide_group.data.length > 0) {
      this.props.onCancel();
    } else {
      notification.warning({
        message: 'You must select at least one group for this guide',
      });
    }
  }

  renderGroupsTable() {
    const { data, is_fetching } = this.props.guide_group;
    const rowSelection = {
      selectedRowKeys: data.map(({ group_id }) => group_id),
      onChange: (_selectedRowKeys, selectedRows) => {
        this.setState({ isModifying: true });
        this.props.onGuideGroupChange();
        this.props.changeGuideGroup(selectedRows);
      },
    };

    return (
      <Table
        className={styles.Table}
        columns={columns}
        dataSource={this.props.current_user.data.group_roles}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: is_fetching,
        }}
        rowKey={({ group_id }) => group_id}
        rowSelection={rowSelection}
        size='middle'
      />
    );
  }

  render() {
    return (
      <Modal
        closable={false}
        title='Assign Group'
        visible={this.props.visible}
        onCancel={this.handleModalCancel}
        onOk={this.handleModalOk}
        okButtonProps={{ disabled: !this.state.isModifying, icon: 'check' }}
        cancelText='Cancel'
        cancelButtonProps={{ icon: 'close' }}
      >
        {this.renderGroupsTable()}
      </Modal>
    );
  }
}

function mapStateToProps({ current_user, guide, guide_mode, guide_group }) {
  return {
    current_user,
    guide_mode,
    guide_group,
    guide_id: guide.data.id,
  };
}

export default connect(mapStateToProps, {
  changeGuideGroup,
  fetchGuideGroup,
  resetGuideGroup,
})(AssignGuideGroupModal);
