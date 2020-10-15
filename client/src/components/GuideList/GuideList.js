import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Result, Row } from 'antd';
import GuideTable from '../GuideTable';
import GuideDetailCard from '../GuideDetailCard';
import { fetchGuideData, resetGuideData } from '../../actions';
import styles from './GuideList.module.css';

class GuideList extends Component {
  constructor(props) {
    super(props);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleViewClick = this.handleViewClick.bind(this);
  }

  componentWillUnmount() {
    this.props.resetGuideData();
  }

  handleRowClick({ id }) {
    this.props.fetchGuideData(id);
  }

  handleViewClick() {
    this.props.history.push(`/guide/view/${this.props.guide.data.id}`);
  }

  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(
        '027dd4ab-bd91-4375-8587-3ed1854cadfb'
      )
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to view the guide list'
        />
      );
    }

    return (
      <Row className={styles.Row} gutter={14}>
        <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
          <div className={styles.TableContainer}>
            <GuideTable canDblClick onRowClick={this.handleRowClick} />
          </div>
        </Col>
        <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
          <GuideDetailCard onViewClick={this.handleViewClick} />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ current_user, guide }) {
  return {
    current_user,
    guide,
  };
}

export default connect(mapStateToProps, {
  fetchGuideData,
  resetGuideData,
})(GuideList);
