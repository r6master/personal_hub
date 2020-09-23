import React, { Component } from 'react';
import { connect } from 'react-redux';
import { fetchMyJobList } from '../../actions';

class MyJobList extends Component {
  componentDidMount() {
    this.props.fetchMyJobList({ page: 0, limit: 10 });
  }

  render() {
    console.log(this.props.my_jobs);
    return <h1>My Job List</h1>;
  }
}

const mapStateToProps = ({ my_jobs }) => {
  return {
    my_jobs,
  };
};

export default connect(mapStateToProps, { fetchMyJobList })(MyJobList);
