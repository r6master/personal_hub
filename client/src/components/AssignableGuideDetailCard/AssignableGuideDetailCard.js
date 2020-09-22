import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Card, Typography } from 'antd';
import Loader from '../Loader';
import { resetGuideData } from '../../actions';
import styles from './AssignableGuideDetailCard.module.css';

const style = {
  height: '85%',
  overflowY: 'scroll',
  overflowWrap: 'break-word',
};

class AssignableGuideDetailCard extends Component {
  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderAssignableGuideDetail(data) {
    return (
      <>
        <Typography>Title: {data.title}</Typography>
        <Typography>Description: {data.description || 'N/A'}</Typography>
      </>
    );
  }

  render() {
    const { data, is_fetching } = this.props.assignable_guide;
    console.log(this.props.assignable_guide);
    return (
      <>
        <Card bodyStyle={style} className={styles.DetailCard} title='Detail'>
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.guide_id && this.renderDefaultMessage()}
          {!is_fetching &&
            data.guide_id &&
            this.renderAssignableGuideDetail(data)}
        </Card>
      </>
    );
  }
}

function mapStateToProps({ assignable_guide }) {
  return {
    assignable_guide,
  };
}

export default withRouter(
  connect(mapStateToProps, { resetGuideData })(AssignableGuideDetailCard)
);
