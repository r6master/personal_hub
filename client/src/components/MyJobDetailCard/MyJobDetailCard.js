import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Card, Typography } from 'antd';
import { Menu, MenuItem } from '@material-ui/core';
import Loader from '../Loader';
import { updateAssignedGuide } from '../../actions';
import styles from './MyJobDetailCard.module.css';

const style = {
  height: '85%',
  overflowY: 'scroll',
  overflowWrap: 'break-word',
};

class MyJobDetailCard extends Component {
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
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.my_job.data.guide_id !== this.props.my_job.data.guide_id) {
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

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderMyJobDetail(data) {
    return (
      <>
        <Typography>Title: {data.title}</Typography>
        <Typography>Reports:</Typography>
        {data.time_finished.map(({ time_finish }) => (
          <Typography key={time_finish}>{time_finish}</Typography>
        ))}
      </>
    );
  }

  render() {
    const { data, is_fetching } = this.props.my_job;
    return (
      <>
        <Card bodyStyle={style} className={styles.DetailCard} title='Detail'>
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.guide_id && this.renderDefaultMessage()}
          {!is_fetching && data.guide_id && this.renderMyJobDetail(data)}
        </Card>
        <Menu
          keepMounted
          anchorEl={this.state.anchorEl}
          open={Boolean(this.state.anchorEl)}
          onClose={this.handleMenuClose}
        >
          <MenuItem onClick={this.handleMenuClose}>Edit</MenuItem>
          <MenuItem onClick={this.handleMenuClose}>Remove</MenuItem>
        </Menu>
      </>
    );
  }
}

function mapStateToProps({ my_job }) {
  return {
    my_job,
  };
}

export default withRouter(
  connect(mapStateToProps, { updateAssignedGuide })(MyJobDetailCard)
);
