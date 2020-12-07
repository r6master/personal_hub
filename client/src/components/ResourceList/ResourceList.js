import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import { Button, Col, Result, Row } from 'antd';
import ResourceTable from '../ResourceTable';
import ResourceDetailCard from '../ResourceDetailCard';
import { fetchResourceData, resetResourceData } from '../../actions';
import styles from './ResourceList.module.css';

class ResourceList extends Component {
  constructor(props) {
    super(props);
    this.state = { isVisible: false, viewMode: 'unordered-list' };
    this.handleResourceModalOpen = this.handleResourceModalOpen.bind(this);
    this.handleResourceModalClose = this.handleResourceModalClose.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleViewModeClick = this.handleViewModeClick.bind(this);
    this.renderActions = this.renderActions.bind(this);
  }

  componentWillUnmount() {
    this.props.resetResourceData();
  }

  handleResourceModalOpen() {
    this.setState({ isVisible: true });
  }

  handleResourceModalClose() {
    this.setState({ isVisible: false });
  }

  handleRowClick({ id }) {
    this.props.fetchResourceData(id);
  }

  handleViewModeClick() {
    this.setState(prevState => {
      if (prevState.viewMode === 'unordered-list') {
        return {
          viewMode: 'table',
        };
      } else {
        return {
          viewMode: 'unordered-list',
        };
      }
    });
  }

  renderActions() {
    if (
      this.props.current_user.data.is_system_admin ||
      this.props.current_user.data.permissions.includes(
        '4adb9c1b-ae45-4d1b-b172-6d2d75ffbaf5'
      )
    ) {
      return [
        {
          icon: 'add',
          iconProps: { style: { color: '#1890ff' } },
          tooltip: 'Add Resource',
          isFreeAction: true,
          onClick: this.handleResourceModalOpen,
        },
      ];
    } else {
      return null;
    }
  }

  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(
        'd30370b5-29c0-4fdb-871a-8e26dd66d5cb'
      )
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to view the resources'
        />
      );
    }

    return (
      <React.Fragment>
        <Tooltip
          title={
            this.state.viewMode === 'unordered-list' ? 'Card View' : 'List View'
          }
        >
          <Button
            className={styles.ViewModeBtn}
            shape='circle'
            size='large'
            icon={
              this.state.viewMode === 'unordered-list'
                ? 'table'
                : 'unordered-list'
            }
            onClick={this.handleViewModeClick}
          />
        </Tooltip>
        <Row className={styles.Row} gutter={14}>
          <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
            <ResourceTable
              actions={this.renderActions()}
              height='65vh'
              isVisible={this.state.isVisible}
              onResourceModalOpen={this.handleResourceModalOpen}
              onResourceModalClose={this.handleResourceModalClose}
              onRowClick={this.handleRowClick}
              viewMode={this.state.viewMode}
            />
          </Col>
          <Col
            className={`${styles.Col} ${styles.ResourceDetailCard}`}
            xl={6}
            lg={6}
            md={6}
            sm={12}
            xs={24}
          >
            <ResourceDetailCard />
          </Col>
        </Row>
      </React.Fragment>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user,
  };
}

export default connect(mapStateToProps, {
  fetchResourceData,
  resetResourceData,
})(ResourceList);
