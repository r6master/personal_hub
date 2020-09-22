import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Result, Row } from 'antd';
import GuideTable from '../GuideTable';
import GuideDetailCard from '../GuideDetailCard';
import { fetchGuideData, resetGuideData, resetGuideList } from '../../actions';
import styles from './GuideList.module.css';

class GuideList extends Component {
  constructor(props) {
    super(props);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleViewClick = this.handleViewClick.bind(this);
  }

  componentWillUnmount() {
    this.props.resetGuideData();
    this.props.resetGuideList();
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
      !this.props.current_user.data.permissions.includes(3)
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
        <Col className={styles.Col} xl={16} lg={16} md={16} sm={12} xs={24}>
          <div className={styles.TableContainer}>
            <GuideTable canDblClick onRowClick={this.handleRowClick} />
          </div>
        </Col>
        <Col className={styles.Col} xl={8} lg={8} md={8} sm={12} xs={24}>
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
  resetGuideList,
})(GuideList);
