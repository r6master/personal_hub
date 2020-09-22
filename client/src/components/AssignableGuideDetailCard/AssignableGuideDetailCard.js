import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Typography } from 'antd';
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
        <Typography>
          Assigned Users:{' '}
          <Button type='primary' shape='circle' icon='plus' size='small' />
        </Typography>
      </>
    );
  }

  render() {
    const { data, is_fetching } = this.props.assignable_guide;
    console.log(this.props.assigned_guide_users);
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

function mapStateToProps({ assignable_guide, assigned_guide_users }) {
  return {
    assignable_guide,
    assigned_guide_users,
  };
}

export default withRouter(
  connect(mapStateToProps, { resetGuideData })(AssignableGuideDetailCard)
);
