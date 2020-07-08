import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Icon, Modal, Table } from 'antd';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

const COLUMNS = [{ title: 'GROUP', dataIndex: 'group', key: 'group' }];

class AssignGuideGroupModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      guideGroupData: [],
      isFetching: false
    };
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const request = await axios.get(`/api/guide_group_info?guide_id=${this.props.guide.data.id}`, authorizeRequest());
    this.setState({
      guideGroupData: request.data,
      isFetching: false
    });
  }

  renderGroupsTable() {
    const rowSelection = {
      selectedRowKeys: this.state.guideGroupData.map(({ group_id }) => group_id),
      onChange: (_selectedRowKeys, selectedRows) => console.log(selectedRows)
    };

    return (
      <Table
        className={styles.Table}
        columns={COLUMNS}
        dataSource={this.props.current_user.data.group_roles}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: this.state.isFetching
        }}
        pagination={false}
        rowKey={({ group_id }) => group_id}
        rowSelection={rowSelection}
        size='middle'
      />
    );
  }

  render() {
    return (
      <Modal
        visible={this.props.isGuideGroupModalVisible}
        onCancel={this.props.onCancel}
        onOk={this.props.onCancel}
      >
        {this.renderGroupsTable()}
      </Modal>
    );
  }
}

function mapStateToProps({ current_user, guide }) {
  return {
    current_user,
    guide
  };
};

export default connect(mapStateToProps)(AssignGuideGroupModal);